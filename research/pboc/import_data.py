"""Reproduce the original PBOC columns in the reader. Never execute upstream code."""
import argparse
import gzip
import hashlib
import json
from collections import Counter
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
VERSION = "26.11.21"
SOURCE = "https://github.com/Qwert-ly/xtext/releases/tag/" + VERSION
DOWNLOAD = "https://github.com/user-attachments/files/35209015/default.json"
DIGEST = "e5e11df9262c691b86deb0445a7ed3b20611ffef06c4a455f096eaf40d0b7983"
FIELDS = "字 音 拼音 諧聲域 聲首 推導音韻地位 推導中古音 推導普通話 見詩經韻 見戰國韻 總出現次數 見西周 少見詞出處 釋義 注釋".split()
SKIP = {"en.wiktionary/Chinese/Etymology", "en.wiktionary/Chinese/Descendants"}
OUT = ROOT / "web" / "data" / "pboc.gz"


def validate(data):
    assert data["fields"] == FIELDS and data["version"] == VERSION
    assert data["source"] == SOURCE and data["sha256"] == DIGEST
    assert data["credit"] == "Nulll (PBOC / Philology-Based Old Chinese)"
    rows = data["rows"]
    counts = Counter(r[0] for r in rows)
    assert len(rows) == 11353 and len(counts) == 10045 and sum(n > 1 for n in counts.values()) == 1103
    assert all(len(r) == len(FIELDS) and len(r[0]) == 1 for r in rows)
    assert sum(bool(r[1]) for r in rows) == 11341
    assert sum(bool(r[3]) for r in rows) == 11339
    assert sum(bool(r[13]) for r in rows) == 10821
    assert sum(bool(r[14]) for r in rows) == 4451
    assert all(not r[13] or (len(r[13]) == 2 and isinstance(r[13][0], str) and
               all(isinstance(item, str) for item in r[13][1])) for r in rows)
    assert [r[1] for r in rows if r[0] == "行"] == ["gˤaŋ", "gˤaŋh", "gˤraŋ", "gˤraŋh"]
    assert [r[1:4] for r in rows if r[0] == "水"] == [["stujʔ", "stujq", "TUJ"]]
    return rows


def transform(raw):
    if hashlib.sha256(raw).hexdigest() != DIGEST:
        raise ValueError("原始文件的版本或内容有变化，需先核对许可、字段与样例。")
    original = json.loads(raw)
    assert set().union(*(r.keys() for r in original)) == set(FIELDS) | SKIP
    result = dict(version=VERSION, source=SOURCE, sha256=DIGEST, fields=FIELDS,
                  credit="Nulll (PBOC / Philology-Based Old Chinese)",
                  license="https://creativecommons.org/licenses/by/4.0/",
                  rows=[[r.get(key) for key in FIELDS] for r in original])
    for source, row in zip(original, validate(result), strict=True):
        restored = {k: v for k, v in zip(FIELDS, row) if v is not None}
        assert restored == {k: v for k, v in source.items() if k not in SKIP}
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path)
    parser.add_argument("--write", action="store_true")
    parser.add_argument("--offline", action="store_true")
    args = parser.parse_args()
    if args.offline:
        assert not args.write and not args.source
        validate(json.loads(gzip.decompress(OUT.read_bytes())))
    else:
        if args.source:
            raw = args.source.read_bytes()
        else:
            with urlopen(DOWNLOAD, timeout=90) as response:
                raw = response.read()
        data = transform(raw)
        if args.write:
            encoded = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
            OUT.write_bytes(gzip.compress(encoded, compresslevel=9, mtime=0))
        assert data == json.loads(gzip.decompress(OUT.read_bytes()))
    print("PBOC", VERSION, "11353 entries, 10045 distinct forms, 1103 with multiple entries")
