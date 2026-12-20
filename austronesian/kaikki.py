#!/usr/bin/env python3
"""列出 Kaikki 语言入口、读取最新下载链接，或按要求下载一个 JSONL 词表。"""

import argparse
import csv
import hashlib
import json
import os
import sys
import tempfile
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

INDEX = Path(__file__).resolve().with_name("kaikki.tsv")
NOTICE = "https://en.wiktionary.org/wiki/Wiktionary:Copyrights"


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get("href")
        if tag == "a" and href and urlsplit(href).path.endswith(".jsonl"):
            self.links.append(href)


def fetch(url):
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.hostname != "kaikki.org":
        raise ValueError("索引或下载地址不在 kaikki.org")
    return urlopen(Request(url, headers={"User-Agent": "Austronesian-CLDF-index/1.0"}), timeout=90)


def resolve(page):
    parser = Links()
    with fetch(page) as response:
        parser.feed(response.read().decode("utf-8"))
        links = sorted({urljoin(response.geturl(), s) for s in parser.links})
    if len(links) != 1:
        raise ValueError(f"页面上有 {len(links)} 个不同 JSONL 下载地址，请人工查看 {page}")
    return links[0]


def download(rec, url, target):
    target = target.resolve()
    meta = target.with_name(target.name + ".source.json")
    if target.exists() or meta.exists():
        raise ValueError("目标数据或来源说明已存在，请使用新文件名")
    target.parent.mkdir(parents=True, exist_ok=True)
    digest, count = hashlib.sha256(), 0
    with tempfile.TemporaryDirectory(dir=target.parent) as d:
        tmp = Path(d) / "data.part"
        with fetch(url) as src, tmp.open("wb") as out:
            for line in src:
                item = json.loads(line)
                if not isinstance(item, dict) or "word" not in item:
                    raise ValueError("遇到缺少 word 字段的记录")
                digest.update(line)
                out.write(line)
                count += 1
            size = src.headers.get("Content-Length")
            if not count or (size and out.tell() != int(size)):
                raise ValueError("下载为空或长度不符，未保存")
        info = dict(rec, jsonl=url, downloaded_utc=datetime.now(timezone.utc).isoformat(),
                    source="Wiktionary contributors, via Kaikki.org / Wiktextract",
                    license="CC-BY-SA and GFDL per Kaikki.org", license_info=NOTICE,
                    rows=count, sha256=digest.hexdigest())
        sidecar = Path(d) / "source.json"
        sidecar.write_text(json.dumps(info, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        os.replace(tmp, target)
        os.replace(sidecar, meta)
    print(f"已保存 {count} 条，来源及校验信息见 {meta.name}")


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("edition", nargs="?", choices=["dictionary", "zhwiktionary"])
    parser.add_argument("language", nargs="?", help="使用索引中的完整语言名，不区分大小写")
    actions = parser.add_mutually_exclusive_group()
    actions.add_argument("--url", action="store_true", help="联网读取当前 JSONL 链接")
    actions.add_argument("--save", type=Path, help="下载至新文件，保留独立来源说明")
    args = parser.parse_args()
    if (args.url or args.save) and not args.language:
        parser.error("联网操作需要指定版本和一种语言")
    with INDEX.open(encoding="utf-8", newline="") as f:
        hits = [r for r in csv.DictReader(f, delimiter="\t")
                if (not args.edition or args.edition == r["edition"])
                and (not args.language or args.language.casefold() == r["language"].casefold())]
    if not hits:
        parser.error("索引中没有这一语言。省略语言名可列出该版本的入口")
    if not (args.url or args.save):
        for r in hits:
            print(r["edition"], r["language"], r["page"], sep="\t")
        return
    if len(hits) != 1:
        parser.error("匹配到多个入口，请检查本地索引")
    url = resolve(hits[0]["page"])
    if args.save:
        download(hits[0], url, args.save)
    else:
        print(url)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as exc:
        sys.exit(f"操作失败。{exc}")
