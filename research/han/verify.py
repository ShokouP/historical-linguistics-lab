"""Check a single BTD entry and three TEI loci. No source text is saved."""

import argparse
import csv
import hashlib
import io
import re
import sys
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree as ET

TEI = "{http://www.tei-c.org/ns/1.0}"
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
BTD = ("https://zenodo.org/api/records/14885154/files/"
       "chinese_transcription_of_buddhist_terms_late_han%20+%20gandhari%20IPA%20+%20OC.csv/content")
VERSIONS = {
    "cbeta-git": ("1756c865ed6e2def8f3ca9f12f5a4ed3a9c17a70", "beg_1a"),
    "cbeta-org": ("7a838f655fbcc8232caccf9c155857e658452779", "beg_16"),
}
SHA256 = {
    "btd.tsv": "e015fcd2750d65590ad5bca65d0d7e2d9bef531e716aa4c07318c2c474d69d8b",
    "cbeta-git.xml": "b9f35b05e1cf0c5550328621c3cfecc959123ebe66473db495d846ba70d824d3",
    "cbeta-org.xml": "1357ef9ab52135da6d705400205a4f2cbe75afe70b307f3a417c177c731b39c1",
}
# Starting line, ending line, target line, apparatus number, variant, witnesses
LOCI = [
    ("0435a15", "0435a16", "0435a15", "0435015", "膩", "明"),
    ("0435a17", "0435a18", "0435a18", "0435015", "膩", "明"),
    ("0439c26", "0439c26", "0439c26", "0439031", "尼", "宋元明宮"),
]


def require(condition, hint):
    if not condition:
        raise ValueError(hint)


def read(name, url, local):
    if local:
        raw = (local / name).read_bytes()
    else:
        with urlopen(url, timeout=40) as response:
            raw = response.read()
    require(hashlib.sha256(raw).hexdigest() == SHA256[name], name + " 与固定版本不符")
    return raw


def check_entry(local):
    raw = read("btd.tsv", BTD, local)
    rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8-sig")), delimiter="\t"))
    hits = [(n, r) for n, r in enumerate(rows, 2) if "貳" in r["Chinese"]]
    require(len(rows) == 409 and len(hits) == 1, "音译表计数不符")
    number, entry = hits[0]
    expected = {
        "Translator": "Lokakṣema",
        "Sanskrit": "akaniṣṭha",
        "Chinese": "阿迦貳吒",
        "Gāndhārī": "",
        "Gāndhārī IPA (tentative)": "*aɣaniʂʈʰ(a)",
        "Location": "; ".join("T224." + pos[0].lstrip("0") for pos in LOCI),
    }
    require(number == 375 and all(entry[k] == v for k, v in expected.items()), "音译条目不符")
    print(f"BTD v1.7 | {len(rows)} 条，含貳 {len(hits)} 条 | 第 {number} 行 | "
          f"{entry['Chinese']} | {entry['Sanskrit']} | {entry['Location']}")


def check_tei(owner, version, star, local):
    url = f"https://raw.githubusercontent.com/{owner}/xml-p5/{version}/T/T08/T08n0224.xml"
    raw = read(owner + ".xml", url, local)
    root = ET.fromstring(raw)
    witnesses = {"#" + x.get(XML_ID): x.text.strip("【】") for x in root.iter(TEI + "witness")}
    apps = {a.get("from"): a for a in root.iter(TEI + "app")}
    notes = {(n.get("n"), n.get("type")): n.text for n in root.iter(TEI + "note")}
    # These exact XML revisions put each of the five required Taishō lines on its own line.
    lines = {}
    for i, line in enumerate(raw.decode("utf-8").splitlines(), 1):
        match = re.match(r'<lb n="(0435a1[5-8]|0439c26)" ed="T"/>', line)
        if match:
            lines[match[1]] = (i, line)

    for j, (start, end, target, label, variant, refs) in enumerate(LOCI):
        anchor = star if j == 1 else "beg" + label
        chosen = "貳" if owner == "cbeta-git" else variant
        line_no, line = lines[target]
        require(re.search(r'<anchor xml:id="' + anchor + r'"[^>]*/>' + chosen, line), target)
        context = lines[start][1] + (lines[end][1] if start != end else "")
        require("阿迦" + chosen + "吒" in re.sub("<[^>]+>", "", context), start)
        app = apps["#" + anchor]
        if j == 1:
            require(app.get("corresp") == "#" + label, "重出标记")
        readings = {witnesses[w]: r.text for r in app for w in r.get("wit", "").split()}
        require(app.find(TEI + "lem").text == chosen, "正文所用字")
        require(readings["大"] == "貳" and all(readings[w] == variant for w in refs), label)
        orig = notes[label, "orig"]
        require(orig == ("貳＝膩【明】＊" if j < 2 else "貳＝尼【三】【宮】"), "原注")
        if owner == "cbeta-org":
            require(readings["CB"] == variant, "CB 读法")
            mod = notes[label, "mod"]
            require(mod == ("膩【CB】【明】＊，貳【大】＊" if j < 2 else "尼【CB】【宋】【元】【明】【宮】，貳【大】"), "校注")
        print(f"{owner} L{line_no} | {target} 正文 {chosen} | {label} 大 貳，{refs} {variant}")


def main():
    parser = argparse.ArgumentParser(description="核对《道行般若經》三处译名与校记。默认联网读取固定版本。")
    parser.add_argument("--local", type=Path, help="仅使用本地 btd.tsv、cbeta-git.xml、cbeta-org.xml")
    args = parser.parse_args()
    check_entry(args.local)
    for owner, (version, star) in VERSIONS.items():
        check_tei(owner, version, star, args.local)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
