# SPDX-License-Identifier: LicenseRef-MITNC-1.0
# Copyright (c) 一安 (ShokouP)
"""Build the public HanZang 1.3.x offline HTML from the approved Android payload."""
from __future__ import annotations

import argparse
import base64
from contextlib import ExitStack
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
ANDROID = HERE.parent
RELEASE = ANDROID / "release"
VERSIONS = ("1.3.0", "1.3.1")
# The digest covers sorted, compact JSON, so checkout line endings do not matter.
PUBLIC_DATA = "84dd48c977eed85675ae6a5b9878f770bffaba2ef1dfd141d455dd97d01dd9a3"
READER_FILES = {"atlas.js", "atlas.css", "index.html", "fflate.js", "lamejs.js", "lame-source.zip"}
FONTS = {f"font/{i}.woff2" for i in range(11)}
DATA_BLOCK = 'application/octet-stream'
STYLE = """
#webNotice13 {padding:10px 16px;background:#fff1db;color:#713a17;margin-top:10px;border-radius:8px}
#webCopy13 {width:100%;font:inherit;padding:12px}
#webRetry13 {overflow-wrap:anywhere;max-width:100%}
footer .webLame13 {white-space:nowrap}
#detail .webLame13 {color:var(--sea);text-decoration:underline;text-underline-offset:3px}
@media(min-width:900px){footer{gap:12px 18px}}
"""
LAME_BUTTON = '<button type="button" class="webLame13" data-lame-source>下载 MP3 编码器源码</button>'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def b64(data):
    return base64.b64encode(data).decode("ascii")


def once(text, old, new):
    require(text.count(old) == 1, f"Unexpected 1.3.x reader layout near {old[:55]!r}")
    return text.replace(old, new, 1)


def omit(text, first, stop):
    require(text.count(first) == text.count(stop) == 1, f"Unexpected bridge layout near {first!r}")
    begin = text.index(first)
    return text[:begin] + text[text.index(stop, begin + len(first)):]


def public_manifest(path):
    data = json.loads(path.read_bytes())
    canonical = json.dumps(data, sort_keys=True, separators=(",", ":")).encode("ascii")
    require(sha(canonical) == PUBLIC_DATA and len(data) == 719,
            "Expected the published 1.3.0 public manifest. Preview and personal material are excluded.")
    return data


def asset_reader(stack, manifest, assets, apk):
    expected = READER_FILES | FONTS | {"data/" + key + ".gz" for key in manifest}
    package = None
    if apk:
        package = stack.enter_context(zipfile.ZipFile(apk))
        infos = [p for p in package.infolist() if p.filename.startswith("assets/") and not p.is_dir()]
        names = [p.filename[7:] for p in infos]
        require(len(names) == len(expected) and set(names) == expected, "Unexpected public APK asset list")
        require(all(p.file_size < 16 * 1024 * 1024 for p in infos), "Unexpected resource size")
    if assets:
        actual = {p.relative_to(assets).as_posix() for p in assets.rglob("*") if p.is_file()}
        require(actual == expected, f"Expected exactly {len(expected)} public files under {assets}")

    def read(name):
        require(name in expected, f"Unknown file {name}")
        blob = package.read("assets/" + name) if package else None
        if assets:
            source = assets / name
            require(source.resolve().is_relative_to(assets.resolve()), "Asset outside release directory")
            require(source.stat().st_size < 16 * 1024 * 1024, f"Oversize resource {name}")
            raw = source.read_bytes()
            require(blob is None or raw == blob, f"APK and directory differ at {name}")
            blob = raw
        require(blob, f"Missing asset {name}")
        if name.startswith("data/"):
            require(sha(blob) == manifest[Path(name).stem], f"Wrong digest for {name}")
        return blob

    return read


def validate_public(read):
    index = json.loads(gzip.decompress(read("data/histidx.gz")))
    require(index["format"] == 13 and index["edition"] == "open" and index["preview"] is False,
            "Only complete public SkTTS assets are accepted")
    require(index["count"] == len(index["u"]) == 18742 and index["frequent"]["covered"] == 5000,
            "Incomplete 1.3.0 frequent-character bank")
    require({x.partition(":")[0] for x in index["entries"]} ==
            set("3 7 m0 m1 m2 m3 m4 m5 n0 n1 n2".split()), "Unexpected reconstruction schemes")
    with zipfile.ZipFile(io.BytesIO(read("lame-source.zip"))) as archive:
        require({"COPYING", "COPYING.LESSER", "LICENSE", "src/js/Lame.js", "USE-IN-HANZANG.txt"} <=
                set(archive.namelist()), "The LAME source or its notices are missing")
        require(archive.testzip() is None, "Damaged LAME source archive")


def adapt_atlas(script, version):
    match = re.search(r"^const COUNT = (\{[^\n]+\});$", script, re.M)
    require(match, "Missing app inventory")
    counts = json.loads(match[1])
    require(counts["old"] == 7662 and counts["pair"] == 7522 and counts["forms"] == 278330 and
            all(counts[k] == 0 for k in ("roots", "bs", "moe", "moesenses")), "Not the public reader")
    require("LicenseRef-MITNC-1.0" in script and "atlasLicenses" in script, "Missing project notices")
    # Retain the package's importer, CSV quoting, chunk pumps and audio renderer.
    # Browser I/O is a separate script. Remove the native port and Android navigation.
    for first, last in [
        ("const mobile = {", "function mobileProgress("),
        ("function readMobileFavorites(", "function applyImported("),
        ("function nativeEvent(", "function pumpExport("),
        ("async function copyText(", "const filtersShown = "),
    ]:
        script = omit(script, first, last)
    script = once(script, '''  if (!mobile.port) {
    notice("保存文件需要在已安装的应用中操作。");
    return false;
  }
  return true;''', "  return webCanSave13();")
    # Do not migrate a different edition's storage key. A user can still choose
    # a JSON backup explicitly, using the app's public-column filter.
    script = once(script, '  if (PUBLIC && rawSaved === null) rawSaved = localStorage.getItem(legacySaved);\n', '')
    script = once(script, 'nativeSend("data", btoa(String.fromCharCode.apply(null, bytes)))',
                  'nativeSend("data", bytes)')
    script = script.replace("nativeSend(", "webWrite13(")
    replacements = {
        f"安卓离线版 {version} 高频字版": f"公开离线网页版 {version} 高频字版",
        "收藏保存在本机应用内。卸载前请导出备份。":
            "收藏保存在当前浏览器。移动、改名或清理浏览器数据前，请导出 JSON 备份。诗稿不在收藏备份内。",
        "按手机返回键可关闭详情或回到上一次查询。导出与备份时，可在系统文件选择器里指定保存位置。":
            "按 / 聚焦搜索框，按 Esc 关闭详情。文件由浏览器下载。未出现下载时，可在页末点“重新下载”。",
        "收藏存于本机应用内，卸载前请导出 JSON 备份。":
            "收藏和自拟方案保存在当前浏览器。移动文件或清理数据前请导出 JSON 备份。诗稿请另存。",
        "本应用优先用系统网页组件内置 gzip 解压": "本页优先用浏览器内置 gzip 解压",
        "应用不会上传文字或调用语音服务。": "本页不会上传文字或调用语音服务。",
        "资料的许可另见本应用": "资料的许可另见本页",
        "安装包不含模型权重": "本页不含模型权重",
        "请检查安装包是否完整": "请检查单页文件是否完整",
        "当前系统缺少 MP3 编码支持。请检查 Android WebView。":
            "当前浏览器缺少离线音频编码支持，请在桌面浏览器中打开完整 HTML。",
        "请检查系统的音频解码和播放设置，或重新打开应用。":
            "请检查浏览器的音频解码和播放权限，或重新打开本页。",
        "采样率不一致，请重新打开应用。": "采样率不一致，请重新打开本页。",
        "未能准备 MP3。请重新打开应用后再试。": "未能准备 MP3。请重新打开本页后再试。",
        " | 汉藏语言对照大全\";": f" | 汉藏语言对照大全 · {version} 公开离线网页\";",
    }
    for before, after in replacements.items():
        script = once(script, before, after)
    src = '"。编码器适用 LGPL-3.0，安装包 assets/lame-source.zip 含对应源码、许可及替换说明。"'
    info = ('"。编码器适用 LGPL-3.0。本文件内附对应源码、许可和原包说明。" + ' +
            json.dumps(LAME_BUTTON, ensure_ascii=False) +
            ' + "。网页将编码器单独嵌在 id 为 lamejs 的脚本中。替换为兼容脚本时，请同步更新文件开头的脚本 SHA-256 摘要。"')
    script = once(script, src, info)
    for needle in ("fetch(", "atlas.channel", "androidplatform.net", "nativeSend(", "mobile.port",
                   "安卓离线版", "Android WebView", "卸载前", "安装包"):
        require(needle not in script, f"Unexpected leftover app dependency: {needle}")
    return script


def stylesheet(read):
    css = read("atlas.css").decode("utf-8")
    for path in sorted(FONTS):
        payload = read(path)
        require(payload.startswith(b"wOF2"), f"Invalid font {path}")
        css = once(css, f'url("{path}")', "url(data:font/woff2;base64," + b64(payload) + ")")
    css += STYLE
    require(not re.search(r"</style|@import|url\((?!data:font/woff2;)", css, re.I),
            "Unexpected external CSS resource")
    return css


def html_parts(read, version):
    html = read("index.html").decode("utf-8")
    scripts = [
        ("fflate", read("fflate.js").decode("utf-8")),
        ("lamejs", read("lamejs.js").decode("utf-8")),
        ("browser-io", (HERE / "browser.js").read_text(encoding="utf-8-sig")),
        ("atlas", adapt_atlas(read("atlas.js").decode("utf-8"), version)),
    ]
    require(all("</script" not in text.lower() and "\r" not in text for _, text in scripts),
            "A script cannot be embedded safely")
    hashes = " ".join("'sha256-" + b64(hashlib.sha256(code.encode()).digest()) + "'" for _, code in scripts)
    csp = (f"default-src 'none'; script-src {hashes}; style-src 'unsafe-inline'; "
           "font-src data:; img-src data:; connect-src 'none'; form-action 'none'; "
           "base-uri 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'")
    html, count = re.subn(r'<meta http-equiv="Content-Security-Policy" content="[^"]+">',
                          '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
                          '<meta name="referrer" content="no-referrer">\n'
                          '<meta http-equiv="x-dns-prefetch-control" content="off">', html)
    require(count == 1, "Missing security policy")
    html = once(html, '<link rel="stylesheet" href="atlas.css">', '<style>' + stylesheet(read) + '</style>')
    html = once(html, f'{version} 离线点读版</title>', f'{version} 公开离线网页版</title>')
    html = once(html, '公 开 点 读 版', '公 开 离 线 网 页')
    html = once(html, f'安卓离线版 {version}', f'公开离线网页版 {version}')
    html = once(html, '<main id="out"', '<p id="webNotice13" role="status" hidden></p>\n<main id="out"')
    html = once(html, '</footer>', LAME_BUTTON + '<a id="webRetry13" hidden download></a></footer>')
    html = once(html, '正在打开本地词表…', '正在打开页内词表和音库…')
    marker = ''.join(f'<script src="{name}.js"></script>' for name in ('fflate', 'lamejs', 'atlas'))
    require(html.count(marker) == 1, "Unexpected reader scripts")
    header, closing = html.split(marker)
    require(not re.search(r"<script\b|\bsrc\s*=", header + closing, re.I), "Unexpected external content")
    tail = "\n".join(f'<script id="{name}">{code}</script>' for name, code in scripts) + closing
    return header.encode("utf-8"), tail.encode("utf-8")


def block(target, name, data):
    target.write(f'<script type="{DATA_BLOCK}" id="{name}">'.encode("ascii"))
    target.write(base64.b64encode(data))
    target.write(b'</script>\n')


def build(args):
    assets = None if args.apk else args.assets
    apk = args.apk
    manifest_path = args.manifest or (ANDROID / 'assets-1.3.0.json' if apk else assets.parent / 'source.json')
    if assets and (assets.parent / 'HanZang.apk').is_file():
        apk = assets.parent / 'HanZang.apk'
    manifest = public_manifest(manifest_path)
    with ExitStack() as stack:
        read = asset_reader(stack, manifest, assets, apk)
        validate_public(read)
        index = read("index.html").decode("utf-8")
        matches = [v for v in VERSIONS if f"{v} 离线点读版</title>" in index]
        require(len(matches) == 1, "Use the public HanZang 1.3.0 or 1.3.1 APK")
        version = matches[0]
        output = (args.output or ANDROID.parent / "dist" / f"HanZang-open-{version}.html").resolve()
        require(output.suffix.lower() == ".html", "An HTML output path is required")
        if assets:
            require(not output.is_relative_to(assets.resolve()), "Keep the HTML outside the Android assets")
        start, tail = html_parts(read, version)
        output.parent.mkdir(parents=True, exist_ok=True)
        temp = tempfile.NamedTemporaryFile(dir=output.parent, prefix=".hanzang-", suffix=".part", delete=False)
        path = Path(temp.name)
        try:
            with temp:
                temp.write(start)
                for key in sorted(manifest):
                    block(temp, "data-" + key, read(f"data/{key}.gz"))
                block(temp, "lame-source", read("lame-source.zip"))
                temp.write(tail)
            path.replace(output)
        finally:
            path.unlink(missing_ok=True)
    digest = hashlib.sha256()
    with output.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    print(f"Public {version} · {len(manifest)} verified data blocks · {len(FONTS)} fonts")
    print(f"{output} · {output.stat().st_size:,} bytes")
    print(f"SHA-256 {digest.hexdigest()}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    inputs = parser.add_mutually_exclusive_group()
    inputs.add_argument("--apk", type=Path, help="Read assets directly from the complete public APK")
    inputs.add_argument("--assets", type=Path, default=RELEASE / "assets",
                        help="Extracted asset directory (default: android/release/assets)")
    parser.add_argument("--manifest", type=Path, help="Override public manifest location")
    parser.add_argument("--output", type=Path, help="Output HTML (default in dist/, named by APK version)")
    try:
        build(parser.parse_args())
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
