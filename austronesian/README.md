# 南岛语研究资料与本地查检

这里整理的是**已取得的两套比较语言学数据和词典入口**。研习本写作已暂停，本目录不含成书、教学网页或应用安装包。两个 ZIP 均可离线使用。查询程序只用 Python 标准库，建议 Python 3.9 或更新版本。

## 从“眼睛”查起

在本目录打开终端。Windows 如习惯用 `py`，可将命令中的 `python` 换成 `py`。无需事先解压。

```sh
python query.py check
python query.py abvd --language Tagalog --meaning eye --exact
python query.py acd --etymon "*maCa" --language Tagalog --form "matá" --exact
python query.py acd --language 19072 --form maCa --exact --json
```

第一条核对两个归档、源文件及表和媒体的清单。第二条在 ABVD 中得到他加禄语 `matá` 与 `mata` 两条原始记录，组号均为 `eye-1`。第三条按 ACD 词源 `*maCa` 追查同一语言的 `matá`，组号是 `30830_1`。第四条用 ACD 的原始南岛语条目演示原记法与供检索的形式，`Value` 为 `*maCa`，`Form` 为 `maCa`。星号表示构拟，大小写和重音符都有意义。

两库的语言编号、词义编号和同源组号各自独立。他加禄语在 ABVD 为 277，在 ACD 为 423。上述例子用词义与词形互查，组号只在本库内使用。ABVD 中同一义项的不同记法不宜自动当作多条独立证据。

### 其他常用查询

```sh
python query.py abvd --group hand-1 --limit 5
python query.py abvd --language 277 --group eye-1 --json
python query.py acd --etymon 30830 --limit 10
python query.py acd --group 30830_1 --limit 5
python query.py acd --help
```

|选项|对应字段与行为|
|---|---|
|`--language`|按语言名称检索，也可填表内 ID、Glottocode 或 ISO 代码。|
|`--meaning`、`--form`|分别查 parameters.csv 的英文 Name 或 Parameter_ID、forms.csv 的 Form。默认匹配片段，词形区分大小写。|
|`--exact`|对名称、词义和词形改用整项匹配。Unicode 先按 NFC 规范化。|
|`--group`|只按 cognates.csv 的完整 Cognateset_ID 查关联。组号后的问号为程序显示的组员存疑标记，查询时省去问号。|
|`--etymon`|ACD 专用。输入完整词源编号或含星号的完整 Name，依 etyma → cognatesets → cognates → forms 追查。一个词源可能对应多个组。|
|`--limit`、`--json`|按词形表顺序默认最多列 15 条。JSON 模式每行一个对象，含完整词形行及对应组员行。指定组或词源时仅列命中的组员行。|

程序直接在压缩包内顺序读表，不生成索引。缺少来源号、组号或借词标记时保留空值，不能据此判断词形无来源、无亲属词或一定为继承词。来源号可在包内 `cldf/sources.bib` 回查。ABVD 的词表编者、校核人和材料说明还可查 `cldf/contributions.csv`，ACD 的词源注记及借词关系另见 `cldf/etyma.csv` 和 `cldf/borrowings.csv`。

## 版本、规模与出处

|数据集|版本与 DOI|对应的完整 Git 提交号|本地归档|
|---|---|---|---|
|Austronesian Basic Vocabulary Database（ABVD）|[v1.0 · 2026-11-17](https://doi.org/10.5281/zenodo.24302782)|[007d0c41ef4232cca80151a0a303d6255d952ad9](https://github.com/lexibank/abvd/tree/007d0c41ef4232cca80151a0a303d6255d952ad9)|[abvd-v1.0-cldf.zip](abvd-v1.0-cldf.zip) · 11,881,802 字节|
|Austronesian Comparative Dictionary（ACD）|[v2.0 · 2025-01-07](https://doi.org/10.5281/zenodo.14608975)|[16085f25f14b43878d3d84d484ee1092f9e40335](https://github.com/lexibank/acd/tree/16085f25f14b43878d3d84d484ee1092f9e40335)|[acd-v2.0-cldf.zip](acd-v2.0-cldf.zip) · 15,122,174 字节|

|统计口径|ABVD|ACD|
|---|---:|---:|
|语言表记录|1,982|1,064|
|词形表实际引用的语言 ID|1,981|1,063|
|词义表记录|210|86,502|
|词形记录|349,637|146,733|
|同源判断记录|291,354|121,682|
|同源判断表涉及的不同组号|19,344|10,857|

行数按 CSV 记录统计，不含表头。ABVD 的 874（Proto-Philippine）和 ACD 的 20004（Formosan）在对应语言表中各有一行，但没有词形直接关联。语言表还包括方言、祖语或分类节点，行数不可当作独立现代语言数。ABVD 用 210 个基础概念组织词表，ACD 条目的释义更细，其 86,502 条词义记录不宜解释成可与 ABVD 直接对应的基础概念。ACD 另有 8,161 条词源和 7,348 条借词关系。

### 归档内容与校验范围

每份 ZIP 保留对应提交中完整的 `cldf/`，含元数据、全套 CSV、书目、上游说明、构建环境记录和关联媒体。ABVD 随附七份媒体文件，ACD 的树以数据 URI 存于 `media.csv`。另附仓库根目录的 `LICENSE`、`CONTRIBUTORS.md`、`README.md`、`.zenodo.json` 及 `metadata.json`。归档未收上游其他目录，原 README 中指向仓库其他位置的图像、说明和相对链接可通过上表的提交链接查阅。

归档时按发布标签核对完整提交号，逐文件核对字节数与上游 Git blob 标识，保留文件原字节。重新打包时增加了顶层目录和 `SOURCE.json`，记录版本、DOI、来源与各文件摘要。这里的 ZIP 与 Zenodo 所发全仓库 ZIP 范围不同，应以本目录的 [SHA256SUMS](SHA256SUMS) 校验本地归档。离线 `check` 检查文件完整性与所列资源是否存在，不评判语言分析，也不检查上游的新版本。

### 署名与许可

两个数据集均由发布方标为 [Creative Commons Attribution 4.0 International（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/)。原许可全文与贡献者说明保存在各包根目录。引用或再发布时请保留作者、版本 DOI、出处、许可和改动说明。建议同时引用上游指定的原始工作和本次使用的版本。

- **ABVD** 的发布记录列 Simon J. Greenhill、Russell D. Gray、Robert Blust，另有大量采集与整理者，详见包内 `.zenodo.json`、`CONTRIBUTORS.md` 和 `contributions.csv`。原始工作为 Greenhill, S. J., Blust, R., & Gray, R. D. (2008). [The Austronesian Basic Vocabulary Database: From Bioinformatics to Lexomics](https://doi.org/10.4137/EBO.S893). *Evolutionary Bioinformatics*, 4, 271–283。数据版见 [Zenodo 24302782](https://zenodo.org/records/24302782)。
- **ACD** 的发布记录列 Robert Blust、Stephen Trussel、Robert Forkel、Alexander D. Smith。上游指定的原始工作为 Blust, R., & Trussel, S. (2020). [The Austronesian Comparative Dictionary, Web edition](https://trussel2.com/ACD/)。数据版见 [Zenodo 14608975](https://zenodo.org/records/14608975)。

## Kaikki 机器可读词典入口

[kaikki.tsv](kaikki.tsv) 收录本次查考的 [英文维基词典版](https://kaikki.org/dictionary/) 46 个入口和[中文维基词典版](https://kaikki.org/zhwiktionary/) 15 个入口。不同版本可能覆盖同一语言。先前下载未完成，目录只保留入口和单语下载工具，不含缓存或残缺词典。

```sh
python kaikki.py
python kaikki.py dictionary Amis
python kaikki.py zhwiktionary 魯凱語 --url
python kaikki.py dictionary Amis --save ../Amis.jsonl
```

前两条只读本地索引。第三条访问语言页面，显示当前 JSONL 地址。第四条联网下载一个语言词表，逐行解析，成功后额外生成 `.source.json` 来源记录和 SHA-256。输出若已存在，请另选文件名。Kaikki 会更新，未来下载的内容和链接可能变化。保存个人下载文件时建议选择仓库外的目录。

词典条目来自 Wiktionary 贡献者，经 Kaikki.org / Wiktextract 提取。Kaikki 的两个版本入口在 *Copyright and license* 一节列出 CC BY-SA 和 GFDL，详见其链接的 [Wiktionary 版权页](https://en.wiktionary.org/wiki/Wiktionary:Copyrights)，以及 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 与 [GFDL](https://www.gnu.org/licenses/fdl.html)。下载所得词典的许可与上面两份 CLDF 数据分别处理。
