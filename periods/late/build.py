#!/usr/bin/env python3
"""重建《中原音韵》四家五栏与中古七栏。仅使用 Python 标准库和 Node.js。"""

import base64
import csv
import hashlib
import io
import json
import shutil
import subprocess
import tarfile
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
ZY = "876fbd7ba2f4bd208c9b69f147f2d89b82a0f0cf"
GY = "258da558e9427d3e65703f85f733a4eeb2da7b08"
EX = "59142e340364947aa5089277185ba524775a670e"
CC0 = "a2010f343487d3f7618affe54f789f5487602331c0a8d03f49e9a7c547cf0499"
ZDB = "zhongyuan-data"
GDB = "tshet-uinh-data"
TABLES = {
    "zy": (ZDB, ZY, "中原音韻.tsv", "2ca3d19af1531c618051b25a53a4f22ba6f8d74bc474e50b1d4a9d5ff1ea4cf8"),
    "gy": (GDB, GY, "韻書/廣韻.csv", "46ed7d7a1cbba3dae2bb463d782bdd46fa9a94e3d6818e553bdc7fadfb45e694"),
    "ws": (GDB, GY, "韻書/王三.csv", "470bd60915648f4449b23c23f56954774b518a0c2b4e03b82fd46e62513961d4"),
    "zlicense": (ZDB, ZY, "LICENSE", CC0),
    "glicense": (GDB, GY, "LICENSE", CC0),
}
# npm 的发行包完整性值。只取加载所需的入口、元数据和许可证，不运行安装脚本。
MODULES = {
    "tshet-uinh": ("0.15.4", "index.js", "Bz93oMaSAkMp7pA6kKeBG3s860r9wbUPG1K/brkSkL01GQUK8okKVZcm0ZOVXCdBCWJXz00CXq+jm2IcYlfdkA=="),
    "tshet-uinh-deriver-tools": ("0.2.0", "dist/index.js", "r4MKw5fmezav00yGDzJkvfwvGnoKPPMmgjJtICFzKSULqUgKLaQQOGieor2Ts48NKcR+0sqOmW3ne2gTjVJa5w=="),
    "tshet-uinh-examples": ("20260629.0.1", "dist/index.js", "1SalMHweR5+St0L5mJbnRnGrcE5HWfHH0HSwwRj4PE0SCydKDg/935W3ZJqPbBgt/7HHetQyPQMgaZ+7Mz2Xyw=="),
}


def download(url):
    for n in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": "Zhongyuan-index-builder/1"}), timeout=45) as f:
                return f.read()
        except OSError:
            if n == 2:
                raise
            time.sleep(2 ** n)


def table(name):
    repo, commit, path, checksum = TABLES[name]
    url = f"https://raw.githubusercontent.com/nk2028/{repo}/{commit}/{quote(path)}"
    data = download(url)
    if hashlib.sha256(data).hexdigest() != checksum:
        raise ValueError(f"{name} 上游字节校验失败")
    return data.decode("utf-8-sig")


def module(name, work):
    version, entry, digest = MODULES[name]
    url = f"https://registry.npmjs.org/{name}/-/{name}-{version}.tgz"
    blob = download(url)
    if base64.b64encode(hashlib.sha512(blob).digest()).decode() != digest:
        raise ValueError(f"{name} npm 字节校验失败")
    dest = work / "node_modules" / name
    with tarfile.open(fileobj=io.BytesIO(blob), mode="r:gz") as pack:
        for filename in ("package.json", "LICENSE", entry):
            data = pack.extractfile("package/" + filename).read()
            out = dest / filename
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(data)
    metadata = json.loads((dest / "package.json").read_bytes())
    if metadata["name"] != name or metadata["version"] != version or metadata["license"] != "MIT":
        raise ValueError(name + " 发包元数据不符")
    return f"{name} {version}\n\n" + (dest / "LICENSE").read_text("utf-8")


def dumps(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"


def prepare(work):
    with ThreadPoolExecutor(max_workers=4) as pool:
        data = dict(zip(TABLES, pool.map(table, TABLES)))
        mit = list(pool.map(lambda key: module(key, work), MODULES))
    if data["zlicense"] != data["glicense"]:
        raise ValueError("两个底表许可内容不一致")
    (work / "CC0-1.0.txt").write_bytes(data["zlicense"].encode())
    (work / "MIT-upstream.txt").write_bytes("\n\n".join(mit).encode())

    def parse(name):
        return csv.DictReader(io.StringIO(data[name], newline=""), delimiter="\t" if name == "zy" else ",")

    g, tupa = [], []
    for k, col in (("gy", "音韻地位"), ("ws", "地位")):
        for r in parse(k):
            g.append([r["字頭"], r[col], r["反切"]])
            tupa.append(r.get("切韻拼音", ""))
        if len(g) != (25336 if k == "gy" else 42568):
            raise ValueError(f"{k} 行数不符")
    rows, notes = [], {}
    for i, r in enumerate(parse("zy")):
        desc = " · ".join([r["聲母"] + "母", r["韻母"], r["聲調"], r["小韻"] + "小韻"])
        forms = [r[key] for key in ["楊耐思", "寧繼福", "unt", "薛鳳生(音位)", "unt(音位)"]]
        rows.append([-1, r["字"], desc, "", *forms])
        message = " · ".join(label + " " + r[key] for label, key in (("释义", "釋義"), ("校注", "校註")) if r[key])
        if message:
            notes[i] = message
    if len(rows) != 5877 or not all(all(r[4:]) for r in rows):
        raise ValueError("中原原表行数或拟音异常")
    sources = [
        dict(name="nk2028 · 中原音韻.tsv", url=f"https://github.com/nk2028/{ZDB}/tree/{ZY}",
             license="CC0 1.0", detail="直接收录各字的小韵、声韵调和现代拟音。原书没有国际音标。"),
        dict(name="nk2028 · 廣韻、王三", url=f"https://github.com/nk2028/{GDB}/tree/{GY}",
             license="CC0 1.0", detail="推导输入取两书的音韵地位。反切保留中古底表写法。"),
        dict(name="unt · zhongyuan.js", url=f"https://github.com/nk2028/tshet-uinh-examples/blob/{EX}/zhongyuan.js",
             license="MIT", detail="依中古地位演算，开启部分例外音变与古入声标记。异读以 / 分隔。"),
        dict(name="TshetUinh.js 0.15.4", url="https://www.npmjs.com/package/tshet-uinh/v/0.15.4",
             license="MIT", detail="按地位描述解析中古音韵类别。"),
        dict(name="tshet-uinh-deriver-tools 0.2.0", url="https://www.npmjs.com/package/tshet-uinh-deriver-tools/v/0.2.0",
             license="MIT", detail="载入推导选项及各方案默认值。"),
    ]
    columns = [
        dict(name="杨耐思 · 音值", detail="《中原音韻音系》，中国社会科学出版社，1981。"),
        dict(name="宁继福 · 音值", detail="《中原音韻表稿》，吉林文史出版社，1985。"),
        dict(name="unt · 音值", detail="《中原音韻》音系簡述，2021。与同作者音位栏互参。"),
        dict(name="薛凤生 · 音位", detail="《中原音韻音位系統》，鲁国尧、侍建国译，北京语言学院出版社，1990。按本方案符号读。"),
        dict(name="unt · 音位", detail="《中原音韻》音系簡述，2021。音位串与表层音值分列。"),
    ]
    late = dict(title="《中原音韵》字表及据中古地位推导的拟音", sources=sources, columns=columns, rows=rows, notes=notes)
    (work / "source.json").write_bytes(dumps(dict(g=g, tupa=tupa, late=late, ref=EX)).encode())
    return g, rows


def main():
    if not shutil.which("node"):
        raise SystemExit("请先安装 Node.js 20 或更新版本。")
    with tempfile.TemporaryDirectory(prefix=".late-", dir=ROOT) as folder:
        work = Path(folder)
        g, direct = prepare(work)
        shutil.copyfile(ROOT / "derive.mjs", work / "derive.mjs")
        subprocess.run(["node", "derive.mjs"], cwd=work, check=True)
        late = json.loads((work / "late.json").read_bytes())
        middle = json.loads((work / "midperiod.json").read_bytes())
        rows = late["rows"]
        if rows[:len(direct)] != direct or [r[:4] for r in rows[len(direct):]] != [[i, *r] for i, r in enumerate(g)]:
            raise ValueError("底表映射有误")
        for data, width, start in ((late, len(g) + len(direct), 4), (middle, len(g), 0)):
            if len(data["rows"]) != width:
                raise ValueError("输出条数不符")
            for r in data["rows"]:
                if len(r) != len(data["columns"]) + start or any(not s for s in r[start:]):
                    raise ValueError(f"空拟音或长度错误 {r}")
        for name in ("CC0-1.0.txt", "MIT-upstream.txt", "late.json", "midperiod.json"):
            path = work / name
            print(hashlib.sha256(path.read_bytes()).hexdigest(), name)
            path.replace(ROOT / name)


if __name__ == "__main__":
    main()
