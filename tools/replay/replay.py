"""Recreate and compare the historical clips in the open 1.1.0 edition."""
import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import gzip
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys

HERE = Path(__file__).resolve().parent
BANK = HERE.parents[1] / 'recordings' / 'history'


def serialize(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).encode()


def encode(pcm):
    import av
    import numpy as np
    codec = av.codec.CodecContext.create('libmp3lame', 'w')
    codec.sample_rate = 24000
    codec.layout = 'mono'
    codec.format = 's16p'
    codec.bit_rate = 32000
    codec.open()
    wave = np.frombuffer(pcm, '<i2').reshape(1, -1)
    frame = av.AudioFrame.from_ndarray(wave, format='s16p', layout='mono')
    frame.sample_rate = 24000
    mp3 = b''.join(bytes(packet) for packet in codec.encode(frame) + codec.encode())
    if len(mp3) < 500:
        raise ValueError('Too little MPEG audio')
    return base64.b64encode(mp3).decode('ascii')


def replay(engine, jobs, output, index_only):
    cmd = ['node', str(HERE / 'plan.js'), str(engine.resolve())]
    build = json.loads(subprocess.check_output(cmd + ['plan']))
    index = build['index']
    scores = build['scores']
    batch = index['batch']

    def check(name, obj):
        original = (BANK / name).read_bytes()
        data = serialize(obj)
        if data != gzip.decompress(original):
            raise ValueError('Content mismatch in ' + name)
        packed = gzip.compress(data, compresslevel=5, mtime=0)
        if output:
            (output / name).write_bytes(packed)
        return packed == original

    if output:
        output.mkdir(parents=True, exist_ok=False)
        (output / 'skipped.json').write_bytes(serialize(build['skipped']) + b'\n')
    exact = int(check('histidx.gz', index))
    print('Index verified:', index['readings'], 'entries,', index['count'],
          'clips,', len(build['skipped']), 'omitted forms', flush=True)
    if index_only:
        return
    import av
    import numpy
    print('Python', sys.version.split()[0], 'PyAV', av.__version__, 'NumPy', numpy.__version__,
          'libavcodec', av.library_versions['libavcodec'], flush=True)

    def chunk(start):
        plans = scores[start:start + batch]
        pcm = subprocess.check_output(cmd + ['render'], input=serialize(plans))
        stream = io.BytesIO(pcm)
        name = f'v{start // batch:03d}.gz'
        originals = json.loads(gzip.decompress((BANK / name).read_bytes()))
        clips = []
        for offset in range(len(plans)):
            size = int.from_bytes(stream.read(4), 'little')
            data = stream.read(size)
            if size < 4000 or len(data) != size or size % 2:
                raise ValueError(f'Bad PCM at index {start + offset}')
            audio = encode(data)
            if audio != originals[offset]:
                raise ValueError(f'MP3 mismatch at index {start + offset} in {name}. '
                                 'Check Node.js, PyAV and libmp3lame versions.')
            clips.append(audio)
        if stream.read():
            raise ValueError('Unconsumed PCM bytes in ' + name)
        return check(name, clips), hashlib.sha256(pcm).digest()

    digest = hashlib.sha256()
    starts = range(0, len(scores), batch)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        for i, (ok, block) in enumerate(pool.map(chunk, starts), 1):
            exact += ok
            digest.update(block)
            if i % 20 == 0:
                print('Verified', i, '/', len(starts), 'audio blocks', flush=True)
    print('All MP3 files identical:', len(scores))
    print('Identical gzip wrappers including index:', exact, '/', len(starts) + 1)
    print('PCM block digest:', digest.hexdigest())


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('engine', type=Path, help='Path to ShokouTTSv0.5 v0.5.0')
    parser.add_argument('--jobs', type=int, choices=range(1, 9), default=3)
    parser.add_argument('--output', type=Path, help='New directory for reproduced blocks and skipped.json')
    parser.add_argument('--index-only', action='store_true', help='Only rebuild the index. No PyAV or NumPy needed.')
    args = parser.parse_args()
    replay(args.engine, args.jobs, args.output, args.index_only)
