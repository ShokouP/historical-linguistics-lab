# 公开版各子库的来源与处理

比较词表各版 DOI 及署名见[比较词表说明](README.md)。本页记录其他数据的处理依据。各项资料遵循表内许可，不随软件代码的许可一并变更。

## 随数据保留

| 数据或编号 | 来源与署名 | 使用条件及已做的整理 |
|---|---|---|
| 双语 WZ、WR、WI、WT、WE | [中文维基词典](https://zh.wiktionary.org/)及[英文维基词典](https://en.wiktionary.org/)贡献者，Tatu Ylonen 的 Wiktextract 及 [Kaikki](https://kaikki.org/) | 按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 发布摘取与整理的词典字段。保留[维基媒体署名规则](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content)所需原词条链接。WI、WT 从汉语原词头回查翻译。 |
| 双语 SV | Ligeia Lugli、Edward Garrett、Christian Faggionato、Samyo Rode、Nikolai Solmsdorf、Ulrich Pagel 的[藏语动词配价资料](https://zenodo.org/records/5596064) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。选取英文释义、转写和语料统计。 |
| 双语 UC | Unicode, Inc. 的 [CLDR 48](https://github.com/unicode-org/cldr/tree/release-48/common) | 按相同键名配对，保留[Unicode License v3](https://github.com/unicode-org/cldr/blob/release-48/LICENSE)全文。 |
| 双语 MW | Wenjie Wang 与 Francis Bond 的 [Myanmar Open Wordnet](https://wordnet.burmese.sg/)，Francis Bond 与 Shan Wang 的 [Chinese Open Wordnet](https://github.com/omwn/omw-data/tree/main/wns/cow) | 缅语侧 CC BY 4.0。中文侧按[原许可](https://github.com/omwn/omw-data/blob/main/wns/cow/LICENSE)保留版权声明、许可和免责声明，适用于复制和修改后的资料及相关说明。 |
| 汉语 CC-CEDICT | Paul Denisowski 发起，[CC-CEDICT 社区](https://www.mdbg.net/chinese/dictionary?page=cc-cedict)维护 | 选取繁体、简体、拼音、英文义，沿用 CC BY-SA 4.0。 |
| 西夏字 | Unicode, Inc. [TangutSources](https://www.unicode.org/Public/18.0.0/ucd/TangutSources.txt)，[tinbreaker 的 tangutdata](https://github.com/tinbreaker/tangutdata/blob/b97b82f2dd10a42776e3ae4e0b739a4e8e262d76/LICENSE)，[英文维基词典模块](https://en.wiktionary.org/wiki/Module:txg/data)及英、中、日文维基词典贡献者 | 字头资料适用 Unicode License v3，tinbreaker 整理的数据为 MIT，维基摘录、重排、辅助翻译为 CC BY-SA 4.0。保留各栏来源、历史版本号、改动说明及三份声明全文。 |
| 历史音 | Axel Schuessler 的[上古和后汉音表](https://zenodo.org/records/14567004)，Laurent Sagart、Kun Ma 的[上古汉语 250 词](https://zenodo.org/records/4548984) | 许氏两表为 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)，整理整音节并补加星号。250 词表采用 CC BY 4.0，合并原表换行，保留页号。 |
| 中古音及韵书 | [nk2028 的切韵资料](https://github.com/nk2028/tshet-uinh-data)，Alexander Delaporte、Guillaume Jacques 的 [PHONO-ML v1.0.0](https://zenodo.org/records/17349283) | 韵书与韵图 CC0 1.0。转写表 CC BY 4.0，按字头、反切、声母和声调建立唯一对应的索引。 |
| 文献上古音 | Nulll (PBOC / Philology-Based Old Chinese) · [26.11.21 版](https://github.com/Qwert-ly/xtext/releases/tag/26.11.21) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。保留 15 个原始字段，未取外部维基词典栏。按原表顺序、拟音、谐声域、释义和注释建立索引。[字段与复查说明](../research/pboc/) |
| 汉末佛典 | Julien Baley 的[译音对照资料](https://zenodo.org/records/14885154) | CC BY 4.0。取 17 个有效字段，增补译者中文检索名，附注损坏处加缺字说明。123 条资料另作[校记与对照](../research/han/indic.md)，不改底表。 |
| 字形与拼音 | [Unicode, Inc. 的 UCD](https://www.unicode.org/Public/18.0.0/ucd/)、[OpenCC](https://github.com/BYVoid/OpenCC)、[python-pinyin](https://github.com/mozillazg/python-pinyin) | 选取单字字段，合并繁简异体与拼音。分别保留 Unicode License v3、Apache 2.0、MIT 署名和许可。 |

## 公开点读版与源码排除的材料

- [STEDT 项目说明](https://larc-iu.github.io/stedt/about/)仍将本次再版条件列为待确定。本版保留项目链接，词根库为空。其他独立授权数据中出现 STEDT 的文献出处或供稿署名，仍照原资料列示。
- [《重編國語辭典修訂本》转换资料](https://github.com/g0v/moedict-data/blob/main/README.md)注明正文依 [CC BY-ND 3.0 TW](https://creativecommons.org/licenses/by-nd/3.0/tw/) 授权，格式转换部分另有 CC0 说明。公开版按禁止改作资料默认排除的口径，不打包索引、正文或分块。
- 双语 HT 的[数据卡](https://huggingface.co/datasets/HuggingQM/modern-Tibetan-comparative-dictionary)标为 MIT，公开点读版未附所据出版辞书的词表。
- [RIME 上古音转录](https://github.com/Hulenkius/RIME_OC_collections)和[白一平、沙加尔作者表](https://sites.lsa.umich.edu/ocbaxtersagart/)在公开点读版中只作资料说明，不附转录、原行号与标记。另行发布的许氏表与 250 词资料依各自授权保留。

以上收录项目未见单独的 CC BY-NC 限制。字体、程序组件与音频的授权各自独立。

## 个人研习版

v1.3.0 的个人研习版使用独立的 Android 包名和原签名。增补材料按本次分发授权仅随个人研习版签名原包提供。此范围与公开点读版、仓库数据目录、单页及开发用音库分开。应用保留各来源的署名、许可及使用提示。第三方资料的另行提取、改作或再分发须遵循各自的权利条件。

| 增补材料 | 个人研习版收录范围 |
|---|---|
| [STEDT](https://larc-iu.github.io/stedt/about/) | J. A. Matisoff 等，2,318 条词根索引。 |
| [Hulenkius 的 RIME_OC_collections](https://github.com/Hulenkius/RIME_OC_collections) | 十栏上古音转录。保留原栏名、标记及出处。 |
| [Baxter 与 Sagart 作者表](https://sites.lsa.umich.edu/ocbaxtersagart/) | 4,967 行。两版共有的 Sagart、Ma 250 词比较资料另有独立来源。 |
| [教育部《重編國語辭典修訂本》第六版](https://github.com/g0v/moedict-data/blob/main/README.md) | 161,194 条。原文 CC BY-ND 3.0 TW，g0v 转换资料中 @kcwu 的格式转换成果为 CC0。 |
| [HuggingQM《现代藏语对照词典》](https://huggingface.co/datasets/HuggingQM/modern-Tibetan-comparative-dictionary) | 34,987 行双栏词对。数据卡标明 MIT，所指范围为词表。 |

本项目的 LicenseRef-MITNC-1.0 只用于一安有权许可的原创部分，不改变第三方授权。
