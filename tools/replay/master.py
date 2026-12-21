"""SkTTS 0.7 offline post-production. Verify the exact public catalogue and all 14,695 indexed MP3 files."""

import argparse
import base64
import gzip
import hashlib
import io
import json
import struct
import subprocess
import sys
import wave
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import av
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BANK = ROOT / "recordings/history"
MODES = {"direct": "D", "assisted": "A", "rule": "R"}


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def serialize(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()


def sha(b):
    return hashlib.sha256(b).hexdigest()


def gz(v):
    return gzip.compress(serialize(v), compresslevel=5, mtime=0)


def check_or_create(path, data):
    if path.exists():
        require(path.read_bytes() == data, "different output: " + path.name)
    else:
        with path.open("xb") as f:
            f.write(data)


def encode(pcm):
    x = np.frombuffer(pcm, "<i2")
    require(
        4000 <= len(x) < 8 * 24000
        and 300 < np.std(x) < 5800
        and np.max(abs(x.astype("int32"))) < 30900,
        "signal",
    )
    codec = av.codec.CodecContext.create("libmp3lame", "w")
    codec.sample_rate = 24000
    codec.layout = "mono"
    codec.format = "s16p"
    codec.bit_rate = 48000
    codec.open()
    frame = av.AudioFrame.from_ndarray(x.reshape(1, -1), format="s16p", layout="mono")
    frame.sample_rate = 24000
    data = b"".join(bytes(pkt) for pkt in codec.encode(frame) + codec.encode())
    require(len(data) > 1200 and data[0] == 255 and data[1] & 224 == 224, "MP3 framing")
    return base64.b64encode(data).decode("ascii")


def read_block(raw, info, i):
    pack = (raw / f"{i:04}.pcm").read_bytes()
    require(sha(pack) == info["blocks"][i]["sha256"], "block hash")
    f = io.BytesIO(pack)
    items = []
    for kind in info["blocks"][i]["methods"]:
        n = struct.unpack("<I", f.read(4))[0]
        data = f.read(n)
        require(n == len(data) and n % 2 == 0, "PCM length")
        items.append((MODES[kind], data))
    require(
        not f.read() and len(items) == min(140, info["size"] - i * 140), "partial block"
    )
    return items


def chunk(raw, info, start, stop):
    out = []
    for i in range(start // 140, (stop - 1) // 140 + 1):
        out.extend(read_block(raw, info, i)[max(start - 140 * i, 0) : stop - 140 * i])
    require(len(out) == stop - start, "range")
    return out


def make_blocks(raw, info, folder, prefix, first, stop, jobs=4):
    def master(i):
        n = first + 140 * i
        sounds = chunk(raw, info, n, min(n + 140, stop))
        mode = "".join(k for k, _ in sounds)
        data = gz([encode(b) for _, b in sounds])
        key = prefix + f"{i:03}.gz"
        check_or_create(folder / key, data)
        return mode

    with ThreadPoolExecutor(max_workers=jobs) as pool:
        modes = "".join(pool.map(master, range((stop - first + 139) // 140)))
    require(len(modes) == stop - first, "read count")
    return modes


def public_bank(raw, doc, out, engine, check=True):
    info = json.loads((raw / "manifest.json").read_bytes())
    require(
        info["version"] == "0.7.0"
        and info["model"] == "OC26D"
        and info["batch"] == 140,
        "wrong model",
    )
    idx = doc["index"]
    require(
        idx["count"] == idx["open"] == len(doc["scores"]) == 14594
        and len(idx["entries"]) == 35789,
        "plan",
    )
    out.mkdir(parents=True, exist_ok=True)
    # Never include a trailing slot outside the public 0..14593 interval.
    modes = make_blocks(raw, info, out, "v", 0, idx["open"])
    form_table = json.loads((engine / "oc26d/fixtures.json").read_bytes())
    ref = info["reference"]
    require(
        {v: i for i, v in enumerate(sorted(form_table["forms"]))} == ref
        and len(ref) == 101,
        "reference list",
    )
    readings = json.loads(gzip.decompress((ROOT / "web/data/pboc.gz").read_bytes()))[
        "rows"
    ]
    hit = [r for r in readings if r[1] in ref]
    require(len(hit) == 376 and len({r[0] for r in hit}) == 374, "PBOC row count")
    clips = []
    for form, i in sorted(ref.items()):
        data = (raw / "reference" / f"{i:03}.wav").read_bytes()
        key = "".join(form_table["forms"][form])
        require(sha(data) == form_table["sha256"][key], "not OC26D " + form)
        with wave.open(io.BytesIO(data)) as w:
            require(
                (w.getnchannels(), w.getframerate(), w.getsampwidth()) == (1, 24000, 2),
                "WAV format",
            )
            clips.append(encode(w.readframes(w.getnframes())))
    idx = dict(idx, model="SkTTS v0.7", run="OC26D", modes=modes, pboc=ref)
    check_or_create(out / "pbvoice.gz", gz(clips))
    check_or_create(out / "histidx.gz", gz(idx))
    expected = {"histidx.gz", "pbvoice.gz"} | {f"v{i:03}.gz" for i in range(105)}
    require({f.name for f in out.glob("*.gz")} == expected, "unexpected block")
    if check:
        for name in expected:
            require(
                (BANK / name).read_bytes() == (out / name).read_bytes(),
                "different " + name,
            )
    print(
        "Public: 14,594 slots",
        dict(Counter(modes)),
        "plus 101 PBOC files / 376 rows. Matched published blocks:",
        check,
        flush=True,
    )
    return idx


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("engine", type=Path, help="unpacked SkTTS v0.7.0 tree")
    p.add_argument("output", type=Path, help="new working directory")
    p.add_argument(
        "--python", default=sys.executable, help="interpreter with SkTTS dependencies"
    )
    p.add_argument("--workers", type=int, default=3, choices=range(1, 9))
    args = p.parse_args(argv)
    out = args.output.resolve()
    out.mkdir(parents=True, exist_ok=False)
    engine = args.engine.resolve()
    doc = json.loads(
        subprocess.check_output(["node", str(HERE / "plan.js"), str(engine), "plan"])
    )
    plans = out / "plans.json"
    plans.write_bytes(serialize({"scores": doc["scores"]}))
    raw = out / "raw"
    subprocess.run(
        [
            args.python,
            "-B",
            "-m",
            "oc26d",
            "--plans",
            str(plans),
            "--output",
            str(raw),
            "--workers",
            str(args.workers),
        ],
        cwd=engine,
        check=True,
    )
    public_bank(raw, doc, out / "encoded", engine)


if __name__ == "__main__":
    main()
