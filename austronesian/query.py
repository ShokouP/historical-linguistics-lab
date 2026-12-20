#!/usr/bin/env python3
"""南岛语 CLDF 原表查询。仅用 Python 标准库，不解压至磁盘，不联网。"""

import argparse
import csv
import hashlib
import io
import json
import sys
import unicodedata
import zipfile
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
PACKS = {"abvd": "abvd-v1.0-cldf.zip", "acd": "acd-v2.0-cldf.zip"}


def normalize(s):
    return unicodedata.normalize("NFC", s)


def rows(z, table):
    member = Path(z.filename).stem + "/cldf/" + table + ".csv"
    with z.open(member) as raw, io.TextIOWrapper(raw, encoding="utf-8-sig", newline="") as f:
        yield from csv.DictReader(f)


def verify():
    checks = {}
    for line in (HERE / "SHA256SUMS").read_text("utf-8").splitlines():
        if line:
            digest, name = line.split(maxsplit=1)
            checks[name] = digest
    for name in PACKS.values():
        archive = HERE / name
        if hashlib.sha256(archive.read_bytes()).hexdigest() != checks[name]:
            raise ValueError(name + " 压缩包校验和不符")
        with zipfile.ZipFile(archive) as z:
            root = archive.stem + "/"
            src = json.loads(z.read(root + "SOURCE.json"))
            files = src["files"]
            paths = [root + p for p in files] + [root + "SOURCE.json"]
            if sorted(z.namelist()) != sorted(paths):
                raise ValueError(name + " 文件清单不符")
            for path, spec in files.items():
                data = z.read(root + path)
                if len(data) != spec["bytes"] or hashlib.sha256(data).hexdigest() != spec["sha256"]:
                    raise ValueError(path + " 文件校验和不符")
            meta = json.loads(z.read(root + "cldf/cldf-metadata.json"))
            for table in meta["tables"]:
                path = "cldf/" + table["url"]
                if path not in files:
                    raise ValueError(path + " 缺失")
            for row in rows(z, "media"):
                url = row["Download_URL"]
                if not url.startswith("data:") and "cldf/" + url not in files:
                    raise ValueError(url + " 媒体缺失")
            print(name, "通过", len(files), "份源文件", src["commit_sha"], src["doi"])


def lookup(z, args):
    def match(value, q, fold=True):
        if not q:
            return True
        x, y = normalize(value), normalize(q)
        if fold:
            x, y = x.casefold(), y.casefold()
        return x == y if args.exact else y in x

    langs = {}
    for row in rows(z, "languages"):
        codes = [row[k].casefold() for k in ("ID", "Glottocode", "ISO639P3code")]
        if match(row["Name"], args.language) or args.language.casefold() in codes:
            langs[row["ID"]] = row
    means = {r["ID"]: r["Name"] for r in rows(z, "parameters")
             if match(r["Name"], args.meaning) or r["ID"] == args.meaning}

    groups = {args.group} if args.group else set()
    if args.etymon:
        ids = {r["ID"] for r in rows(z, "etyma")
               if args.etymon == r["ID"] or normalize(r["Name"]) == normalize(args.etymon)}
        groups = {r["ID"] for r in rows(z, "cognatesets") if r["Etymon_ID"] in ids}
        if not groups:
            return []
    memberships = defaultdict(list)
    if groups:
        for row in rows(z, "cognates"):
            if row["Cognateset_ID"] in groups:
                memberships[row["Form_ID"]].append(row)
    records = []
    for row in rows(z, "forms"):
        lid, pid = row["Language_ID"], row["Parameter_ID"]
        if lid not in langs or pid not in means:
            continue
        if groups and row["ID"] not in memberships:
            continue
        if not match(row["Form"], args.form, False):
            continue
        records.append(row)
        if len(records) >= args.limit:
            break

    if not groups and records:
        wanted = {r["ID"] for r in records}
        for row in rows(z, "cognates"):
            if row["Form_ID"] in wanted:
                memberships[row["Form_ID"]].append(row)
    return [
        dict(dataset=args.dataset, language=langs[r["Language_ID"]]["Name"],
             meaning=means[r["Parameter_ID"]], form=r, groups=memberships[r["ID"]])
        for r in records
    ]


def show(records, as_json):
    if not records:
        print("未匹配到记录。可检查大小写、词义、音标或组号。", file=sys.stderr)
        return
    if as_json:
        for rec in records:
            print(json.dumps(rec, ensure_ascii=False))
        return
    out = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n")
    out.writerow(["语言ID", "语言", "词义", "Form", "组号", "借词标记", "Form_ID", "来源号"])
    for rec in records:
        r = rec["form"]
        groups = [g["Cognateset_ID"] + ("?" if g["Doubt"].casefold() == "true" else "")
                  for g in rec["groups"]]
        out.writerow([r["Language_ID"], rec["language"], rec["meaning"], r["Form"],
                      ", ".join(groups), r.get("Loan", ""), r["ID"], r["Source"]])


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    cli = argparse.ArgumentParser(description=__doc__)
    cmd = cli.add_subparsers(dest="dataset", required=True)
    cmd.add_parser("check", help="核对压缩包、清单、源文件、表与媒体")
    for code in PACKS:
        p = cmd.add_parser(code, help="查 " + code.upper())
        p.add_argument("--language", default="", help="语言名、语言 ID、Glottocode 或 ISO 代码")
        p.add_argument("--meaning", default="", help="原表英文词义或 Parameter_ID")
        p.add_argument("--form", default="", help="原表 Form，区分大小写")
        p.add_argument("--exact", action="store_true", help="语言名、词义、词形按整项匹配")
        p.add_argument("--limit", type=int, default=15, help="按原表顺序返回的上限，默认 15")
        p.add_argument("--json", action="store_true", help="逐行输出 JSON，含完整词形记录及匹配的组员记录")
        group = p.add_mutually_exclusive_group()
        group.add_argument("--group", default="", help="本表内的完整 Cognateset_ID")
        if code == "acd":
            group.add_argument("--etymon", help="完整词源号或带星号的原拟式，区分大小写")
        else:
            p.set_defaults(etymon="")
    args = cli.parse_args()
    if args.dataset == "check":
        verify()
        return
    if args.limit < 1:
        cli.error("--limit 必须大于零")
    with zipfile.ZipFile(HERE / PACKS[args.dataset]) as z:
        show(lookup(z, args), args.json)


if __name__ == "__main__":
    try:
        main()
    except (OSError, zipfile.BadZipFile, ValueError, KeyError, csv.Error) as exc:
        sys.exit(f"读取失败，请检查数据包与校验清单。{exc}")
