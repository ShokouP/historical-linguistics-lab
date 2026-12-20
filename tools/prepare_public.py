#!/usr/bin/env python3
"""Build the reviewed public data bundle without executing the source HTML.

Python 3.10+. Examples:
    python tools/prepare_public.py --html ORIGINAL.html --out data
    python tools/prepare_public.py --assets DIR_OF_GZ --counts-dir DIR_OF_COUNTS --out data

The original release is local input, never included in this tool. Source data
and fonts keep their respective licenses. Only the listed datasets are read.
"""
from __future__ import annotations

import argparse
import base64
from collections import Counter, defaultdict
import gzip
import hashlib
import json
from pathlib import Path
import re

# SHA-256 of the decoded source JSON bytes for the reviewed release. This also
# accepts the same chunks when recompressed with another gzip level or timestamp.
DIGESTS = {
    "aliases": "c5caa212a9af665cd3338fa6cc9d0b25017f6b45532b2234c8bd13309e3a4a29",
    "bib": "da0f6630f5725bd6d49b195dbabade9cf40824aea76ed9bfd39f7a71c068a14f",
    "buddhist": "0974fa86869b0ca3ce195d3c163c272e65ce4e98962286689cfa81f4555c2d96",
    "cedict": "cc3e194dde6a57240cff62d93d7a7b3e0b55a65128bde5a0724c23ecaa70f5fd",
    "chars": "09711a25266d21c9c58d8698a007c57fed49dd64ec8c1dc330dd8e9f86f26e72",
    "cmp": "15032142f1e487b75db75b5db5724ccdfc0f92f9f9c32bbb4d88ef5c193502bc",
    "dic": "b251918372d0d87dd8aa1490d925c012ac9c686981e724a4c4272097b9c00e24",
    "fontnote": "2f159818d6466265f4595a8a3ca9d1ecf4a58aeef85164a9ca6921227951bab6",
    "forms": "49ae28e450b14d2cd26b573ebc95b568c54aac5477025f40f719984c593850e6",
    "licenses": "403153213d1c38544bde4514b113b2dd553beae4ce785fb8b8197d35be567c64",
    "line": "e1752e60b132f68be9aa5cdf28089f86d664c8f8208e86cd75ec8fd2d2f6658c",
    "mid": "fa3fffcdbc6e0842fd6e0bcc2a29e52a0a94466801f518961c4e75c2d4be6128",
    "notes": "ed3fda980617e6858d832acf08ade44b2044035c2e01c082d42864e579aec85c",
    "old": "224769b13220814c366311f753d680e4e28fc2a1dcd56cb53c3aa883456ea004",
    "oldsource": "4277ed15e924b4b3961a3590347ddc1c7f413724f18f0da4a5a4d9b9a2db383d",
    "tangut": "28ef46c441da4db0bdafdbefb45301c1b736b63613e86202958f19296c0cb85e"
}
AUTHORS = {
    "sagartst": ["v2.1","Laurent Sagart、Guillaume Jacques、Yunfan Lai、Johann-Mattis List",2024],
    "suntb": ["v4.1","Sūn, Hóngkāi",2024],
    "beidasinitic": ["v5.1","Beijing University",2024],
    "liusinitic": ["v1.4","Liú Lìlǐ、Wáng Hóngzhōng、Bǎi Yíng",2024],
    "wangbcd": ["v1.0","Feng, Wang",2021],
    "lairgyalrong": ["v0.4","Yunfan Lai、Johann-Mattis List",2024],
    "naganorgyalrongic": ["v3.1","Yasuhiko Nagano、Marielle Prins",2024],
    "simsrma": ["v1.3","Nathaniel Sims",2024],
    "dhakalsouthwesttibetic": ["v1.0","Dubi Nanda Dhakal、Johann-Mattis List、Sean Roberts",2024],
    "hillburmish": ["v0.2","Gong, Xun、Hill, Nathan W.",2022],
    "mannburmish": ["v1.3","Noel Walter Mann",2024],
    "satterthwaitetb": ["v4.0","Satterthwaite-Phillips, Damian",2021],
    "wangbai": ["v1.1","Wang, Feng",2024],
    "allenbai": ["v4.1","Bryan Allen",2024],
    "zhaobai": ["v1.1","Zhao, Yānzhēn",2024],
    "yangyi": ["v1.3","Cathryn Yang",2024],
    "yanglalo": ["v4.0","Cathryn Yang",2024],
    "castroyi": ["v1.1","Andy Castro、Brian Crook、Royce Flaming",2024],
    "lamanisoic": ["v1.1","Lama, Ziwo Q.-F.",2024],
    "zhoubizic": ["v1.2","Zhou, Yulou",2024],
    "starostintujia": ["v1.0","George S. Starostin",2024],
    "leecaijia": ["v1.3","Lee, Man Hei",2025],
    "chindialectsurvey": ["v1.1","Nathan Statezni",2024],
    "sohartmannchin": ["v3.1","Helga So-Hartmann",2024],
    "starostinkaren": ["v1.0","George S. Starostin",2024],
    "marrisonnaga": ["v3.1","Geoffrey E. Marrison",2024],
    "abrahammonpa": ["v3.1","Binny Abraham、Kara Sako、Elina Kinny、Isapdaile Zeliang",2024],
    "bodtkhobwa": ["v3.3","Timotheus A. Bodt、Johann-Mattis List",2024],
    "lieberherrkhobwa": ["v2.1","Ismail Lieberherr、Timotheus Adrianus Bodt",2019],
    "halenepal": ["v4.0","Austin Hale",2024],
    "liunewari": ["v1.1","Zhenyang Liu、Guillaume Jacques、Johann-Mattis List",2025],
}
OC = (3, 7)
DIC = {"WZ", "WR", "WE", "SV", "UC", "MW", "WI", "WT"}
KEEP_LICENSES = ("tib.license", "mya.license", "opp.txt", "uni.license", "pako.lic", "pinyin")
BY4 = 'https://creativecommons.org/licenses/by/4.0/'
BYSA4 = 'https://creativecommons.org/licenses/by-sa/4.0/'
CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/'


def require(ok, why):
    if not ok:
        raise ValueError(why)


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'), allow_nan=False).encode('utf8')


def read_inputs(html, assets, counts_dir):
    data = {}
    if html is not None:
        # Read only selected base64 blocks and the JSON literal. No eval or JS.
        text = html.read_text(encoding='utf-8-sig')
        marker = re.search(r'\bconst\s+COUNT\s*=\s*(?=\{)', text)
        require(marker, 'Missing COUNT in input HTML')
        counts, _ = json.JSONDecoder().raw_decode(text[marker.end():])
        require(isinstance(counts, dict), 'Invalid COUNT in input HTML')
        chunks = {}
        for match in re.finditer(r"""<script\b[^>]*\bid=['"]data-([A-Za-z0-9_]+)['"][^>]*>(.*?)</script\s*>""", text, re.S | re.I):
            name = match.group(1)
            if name in DIGESTS:
                require(name not in chunks, f'Duplicate chunk {name}')
                chunks[name] = base64.b64decode(''.join(match.group(2).split()), validate=True)
        require(chunks.keys() == DIGESTS.keys(), f'Missing input chunks {set(DIGESTS) - chunks.keys()}')
    else:
        chunks = {k: (assets / f'{k}.gz').read_bytes() for k in DIGESTS}
        counts = {}
        if counts_dir is not None:
            for n in ('chars', 'cmp', 'dic', 'mid', 'old', 'roots', 'tangut', 'word'):
                part = json.loads((counts_dir / f'{n}.json').read_text('utf-8-sig'))
                counts.update(part)
    for k, blob in chunks.items():
        raw = gzip.decompress(blob)
        require(hashlib.sha256(raw).hexdigest() == DIGESTS[k],
                f'{k} differs from the reviewed release. Recheck provenance before changing DIGESTS.')
        data[k] = json.loads(raw)
    for key, actual in (('forms', sum(map(len, data['forms']))), ('old', len(data['old']['a'])),
                        ('dic', len(data['dic']['rows'])), ('cedict', len(data['cedict']))):
        if counts:
            require(counts.get(key) == actual, f'Inconsistent source statistics for {key}')
    return data


def old_chinese(src):
    old, lines = src['old'], src['line']
    heads = [[row[0]] + [row[j] if j in OC else [] for j in range(1, 13)]
             for row in old['a'] if any(row[j] for j in OC)]
    keep = {row[0] for row in heads}
    src['line'] = {c: [e for e in lines[c] if e[0] in OC] for c in lines if c in keep}
    flags = {c: [e for e in es if e[0] in OC] for c, es in old['flag'].items() if c in keep}
    cols = [name if j == 0 or j in OC else '' for j, name in enumerate(old['cols'])]
    src['old'] = {'a': heads, 'flag': {k: v for k, v in flags.items() if v},
                  'auth': [], 'sag': old['sag'], 'cols': cols}
    src['oldsource'] = {str(j): src['oldsource'][str(j)] for j in OC}
    src['oldsource']['3']['file'] = 'OCMtab.tsv'
    for j in OC:
        src['oldsource'][str(j)].update(license='CC0 1.0', licenseUrl=CC0, author='Axel Schuessler')
    for row in heads:
        keys = {(j, k) for j in OC for k in range(len(row[j]))}
        refs = {(j, k) for j, k, line in src['line'][row[0]] if isinstance(line, int) and line > 0}
        require(keys == refs, f'Inconsistent line data for {row[0]}')
        require(all((x[0], x[1]) in keys for x in flags.get(row[0], [])), 'Orphan annotation')
    for j in OC:
        file = src['oldsource'][str(j)]
        require(file['rows'] == sum(i == j for xs in src['line'].values() for i, k, n in xs),
                f'Incorrect raw count for {j}')
        require(file['unique'] == sum(len(r[j]) for r in heads), f'Incorrect reading count for {j}')
    return dict(old=len(heads), single=sum(len(r[0]) == 1 for r in heads),
                four=0, pair=sum(all(r[j] for j in OC) for r in heads),
                ocs=sum(len(r[j]) for j in OC for r in heads), bs=0, sag=len(old['sag']),
                bud=len(src['buddhist']), raw=sum(map(len, src['line'].values())),
                columns=[sum(bool(r[j]) for r in heads) for j in range(1, 13)])


def stats(rows):
    return dict(rows=len(rows), headwords=len({(r[0], r[1]) for r in rows}),
                zh=sum(bool(r[3]) for r in rows), en=sum(bool(r[4]) for r in rows),
                romanized=sum(bool(r[2]) for r in rows))


def dictionaries(src):
    dic = src['dic']
    rows = [r for r in dic['rows'] if r[5] in DIC]
    meta = dic['meta']
    by_lang, by_src = defaultdict(list), defaultdict(list)
    for r in rows:
        by_lang[r[0]].append(r)
        by_src[r[5]].append(r)
    require(set(by_src) == DIC, 'Unexpected dictionary source set')
    sources = {k: v for k, v in meta['sources'].items() if k in DIC}
    for k, v in sources.items():
        v.update(stats=stats(by_src[k]), rows=len(by_src[k]))
    languages = {k: v for k, v in meta['languages'].items() if k in by_lang}
    meta.update(languages=languages, sources=sources, stats=stats(rows),
                by_language={k: stats(by_lang[k]) for k in languages})
    src['dic'] = {'rows': rows, 'meta': meta}
    return dict(dic=len(rows), heads=meta['stats']['headwords'], dzh=meta['stats']['zh'],
                dlangs=len(languages), dsrc=len(sources))


def comparative(src):
    cmp = src['cmp']
    tables, p, langs, forms = cmp['S'], cmp['P'], cmp['L'], src['forms']
    require(len(tables) == len(AUTHORS) and {s['id'] for s in tables} == AUTHORS.keys(), 'Unreviewed table')
    require(len(p) == len(forms), 'Misaligned concept keys')
    form_counts = Counter()
    for i, group in enumerate(forms):
        for row in group:
            idx = langs[row[0]][0]
            require(idx == p[i][0], 'Mismatched language and concept')
            form_counts[idx] += 1
    for i, s in enumerate(tables):
        version, authors, year = AUTHORS[s['id']]
        require(s['version'] == version and s['license'] == 'CC BY 4.0' and
                s['nForms'] == form_counts[i], f"Unknown release {s['id']}")
        s['url'] = f"https://github.com/lexibank/{s['id']}/tree/{version}"
        s['releaseCredit'] = f"{authors} ({year})"
    return dict(samples=len(langs), concepts=len(p), forms=sum(form_counts.values()), sources=len(tables),
                cid=len({r[3] for r in p if r[3]}), withzh=sum(bool(r[5]) for r in p),
                glottes=len({r[3] for r in langs if r[3]}))


def unchanged_stats(src):
    h, m, tangut = src['chars'], src['mid'], src['tangut']['rows']
    return dict(chars=len(h), uni=sum(any(r[1:12]) for r in h),
                mandarin=sum(bool(r[1] or r[12]) for r in h), jyut=sum(bool(r[2]) for r in h),
                guang=sum(r[0] == 0 for r in m['g']), wang=sum(r[0] == 1 for r in m['g']),
                middle=len(m['g']), phon=len(m['m']), ym=len(m['y']), jiaym=len(m['y2']),
                fw=len(m['wfs']), mllinks=sum(i >= 0 for i in m['mli']), wlinks=len(m['wf']),
                tg=len(tangut), tgs=sum(any(r[6:11]) for r in tangut),
                cedict=len(src['cedict']), wordunion=len({r[0] for r in src['cedict']}),
                roots=0, rootzh=0, moe=0, moesenses=0)


def add_notices(src, counts):
    # Preserve legal texts verbatim, including the copyright lines in MIT and OFL licenses.
    src['licenses'] = {k: src['licenses'][k] for k in KEEP_LICENSES}
    s = src['oldsource']
    early = f"""许思莱上古与后汉音表

Axel Schuessler, Some Old Chinese and Han Chinese reconstructions of Axel Schuessler（2024）
https://doi.org/10.5281/zenodo.14567004
CC0 1.0　{CC0}

简式上古音取 OCMtab.tsv，共 {s['3']['heads']:,} 个字头。后汉音取 LHantab.tsv，共 {s['7']['heads']:,} 个字头。合计 {counts['old']:,} 个不同字头，其中 {counts['pair']:,} 个两表均有记录。
从 zi、syl_bok 取原字头和整音节，给拟音补加星号，音形按 NFC 整理。同一栏同一字头的相同拟音合并展示，保留每条来源行号。分项拼接与整项不同处照录整项并作提示。拟音属于历史音系研究，无法直接听到当时的发音。

相关词表
Laurent Sagart、Kun Ma（2020）A 250-item list of Old Chinese vocabulary in the Baxter-Sagart reconstruction
https://zenodo.org/records/4548984
https://doi.org/10.1163/19606028-bja10002
CC BY 4.0　{BY4}
据 PDF 第 3–8 页抽取概念号、英文义、字头、拟音、附注和页码。合并跨行注释，保留原表空项，共 {counts['sag']} 行。此表按概念编排，与许氏字头表分开使用。
"""
    dic = src['dic']['meta']
    notes = [f"双语词典共有 {counts['dic']:,} 行，按语言和原词头去重为 {counts['heads']:,} 个词头。",
             dic['transcription'], "各表分开署名，站内检索和显示不改变各自的许可。"]
    for k, item in dic['sources'].items():
        notes.append(f"{k}　{item['name']}　{item['rows']:,} 行\n{item['credit']}\n{item['url']}\n"
                     f"{item['license']}　{item['license_url']}\n{item['changes']}")
        if item.get('notice'):
            notes.append(item['notice'])
    cmp = [f"跨语对照 · {counts['sources']} 份比较数据",
           f"共 {counts['samples']:,} 份来源内样本、{counts['concepts']:,} 个来源内义项、{counts['forms']:,} 条词形。"
           "各表独立统计。同一调查点或同一材料可能出现在多份来源中。组号只在原表规定的范围内解释。",
           "采用各表的固定版 CLDF 数据，按语言和字段筛选，补入中文名、检索词和索引，调整储存结构，"
           f"保留原表可用的来源标记和注释。比较词表按 CC BY 4.0 使用。{BY4}"]
    for r in src['cmp']['S']:
        cmp.append(f"{r['name']}　{r['id']} {r['version']}　{r['nForms']:,} 条\n{r['citation']}\n"
                   f"发布版署名　{r['releaseCredit']}\n{r['url']}\nhttps://doi.org/{r['doi']}")
    tg = src['notes']['tangut'].split('## 数据格式与复核', 1)[0].rstrip()
    src['notes'] = dict(early=early.rstrip(), dictionaries='\n\n'.join(notes),
                        compare='\n\n'.join(cmp), tangut=tg)
    src['licenses']['sources.txt'] = f"""汉字与字形检索
Unicode, Inc. · Unicode Character Database 18.0.0，选取 Unihan 读音、释义、部首笔画及相关字形等字段，重排为字头索引。Unicode License v3。
https://www.unicode.org/Public/18.0.0/ucd/
OpenCC · STCharacters / TSCharacters，选取单字简繁关系，并入字形索引。Apache License 2.0。
https://github.com/BYVoid/OpenCC
python-pinyin · 多音提示，调整分隔符，按码位并入普通话字段。MIT。
https://github.com/mozillazg/python-pinyin

中古音及韵书
nk2028 · tshet-uinh-data，选取《广韵》、王三、两种《韵镜》及反切资料，保留校订并重排。CC0 1.0　{CC0}
https://github.com/nk2028/tshet-uinh-data
Alexander Delaporte、Guillaume Jacques（2025）PHONO-ML Database，v1.0.0，转写表 {counts['phon']:,} 条。按字头、反切、声母、声调与《广韵》建立唯一匹配索引。CC BY 4.0　{BY4}
https://doi.org/10.5281/zenodo.17349283

佛典译音
Julien Baley（2025）Chinese Transcription of Buddhist Terms in the Late Hàn Dynasty - Dataset
https://zenodo.org/records/14885154
CC BY 4.0　{BY4}
取原表 {counts['bud']} 行、17 个有效字段，另配译者中文检索名。原表“拘利”犍陀罗语附注含缺字，改作缺字提示。

汉语辞典
CC-CEDICT 由 Paul Denisowski 发起，现由 CC-CEDICT 社区维护。使用 MDBG 发布的 v1 数据，按繁体、简体、拼音、英文义整理成表，改编数据继续使用 CC BY-SA 4.0。
https://www.mdbg.net/chinese/dictionary?page=cc-cedict
{BYSA4}

其他来源
双语、跨语及历史音资料请参看各库说明和逐条出处。西夏字的分栏出处与原始声明随字表附存。字体和检索组件另按原许可使用。"""


def prepare(data):
    counts = {}
    for func in (old_chinese, dictionaries, comparative, unchanged_stats):
        counts.update(func(data))
    data['roots'] = {'rows': [], 'groups': {}, 'topics': {}}
    add_notices(data, counts)
    require(data.keys() == set(DIGESTS) | {'roots'}, 'Unexpected data chunk')
    return counts


def save_bundle(data, counts, target):
    target.mkdir(exist_ok=True, parents=True)
    expected = {f'{name}.gz' for name in data} | {'counts.json'}
    extra = {p.name for p in target.iterdir()} - expected
    require(not extra, 'Use a dedicated output folder without unrelated files')
    for key, value in data.items():
        raw = encode(value)
        for term in ('HuggingQM', '三万词汇-汉藏', 'moedict-data', 'moedict_README.md',
                     'RIME_OC_collections', 'BaxterSagartOC2015', 'file:///', 'AppData\\', 'C:\\Users\\'):
            require(term.encode() not in raw, f'Unexpected legacy reference in {key}')
        p = target / (key + '.gz')
        require(not p.is_symlink(), f'Unexpected symlink {p.name}')
        with p.open('wb') as f:
            with gzip.GzipFile(filename='', mode='wb', fileobj=f, compresslevel=9, mtime=0) as gz:
                gz.write(raw)
        require(gzip.decompress(p.read_bytes()) == raw, f'Failed roundtrip for {key}')
    p = target / 'counts.json'
    require(not p.is_symlink(), 'Unexpected symlink for counts')
    p.write_bytes(encode(counts) + b'\n')


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    inp = ap.add_mutually_exclusive_group(required=True)
    inp.add_argument('--html', type=Path, help='Original offline HTML with data-* and COUNT')
    inp.add_argument('--assets', type=Path, help='Directory of original data/*.gz files')
    ap.add_argument('--counts-dir', type=Path, help='Optional original counts for --assets')
    ap.add_argument('--out', type=Path, default=Path(__file__).resolve().parent.parent / 'data')
    args = ap.parse_args()
    if args.assets and args.assets.resolve() == args.out.resolve():
        ap.error('Source and public output must be separate')
    if args.counts_dir and not args.assets:
        ap.error('--counts-dir requires --assets')
    data = read_inputs(args.html, args.assets, args.counts_dir)
    counts = prepare(data)
    save_bundle(data, counts, args.out)
    print(json.dumps(counts, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()

