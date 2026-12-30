# 历史语言学研习库

<img src="android/icons/icon.svg" alt="写有水和藏文 ཆུ 的书页" width="96" align="right"/>

从一个字、一个词义或一条异文开始，核对汉藏语系的词表、拟音与原文。本仓库还收有 [汉藏和印欧研习读本](books/) 和 [南岛语比较资料](austronesian/)。

## 汉藏语言对照大全 v1.3.1

| Android 安装包 | 拟音方案 | 男女声组数 | 单音节拟音段数 | 下载大小 |
|---|---:|---:|---:|---:|
| [个人研习版](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.1/HanZang-personal-1.3.1.apk) | 22 | 31,203 | 62,406 | 336.7 MB |
| [公开点读版](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.1/HanZang-open-1.3.1.apk) | 12 | 18,742 | 37,484 | 203.4 MB |

**升级请选原版本，保留旧应用直接安装。** 个人研习版包名为 <code>org.hanzang.atlas</code>，公开点读版为 <code>org.hanzang.atlas.open</code>。两版可并装，收藏和草稿各自保存。升级前建议导出收藏 JSON，诗稿需另存正文或诗笺。设备需 Android 8.0 或更高版本，建议更新系统 WebView。

[电脑离线网页版](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.1/HanZang-open-1.3.1.html) · [《桑中》变速对听与逐字音高图](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.1/HanZang-Sangzhong-AB.html) · [版本说明](https://github.com/ShokouP/historical-linguistics-lab/releases/tag/v1.3.1) · [SHA-256](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.1/SHA256SUMS)

[图文指南（v1.3.0）](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-guide-1.3.0.html) · [五千字点读对照表](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-5000-1.3.0.csv)

单页、指南和 CSV 均采用公开点读版的资料范围。下载 HTML 后用现代浏览器打开即可离线查阅。桌面版建议用 Chrome 或 Edge。阅读器无需语音服务或 API 密钥。打开资料中的外部原典链接时需要联网。

### 逐字标音与保调变速

打开“诗词创作 → 拟音朗读”，字下会显示实际采用的 IPA。点带下划线的字可以选读，缺音处可以补音。切换取音方案后，音标跟着更新。

播放和 MP3 导出可选 **0.8×、1×、1.25×、1.5×、1.75×、2×**。试着在播放条上选 2×，暂停后换速，再点“继续”。保存 MP3 时可单独选 1.25×，不改变下次试听的速度。原速沿用既有音频，其他档位采用波形相似性叠加法（WSOLA）尽量保持音高。快速转折和短韵尾可能略有变化，校音时建议用 1×。

### 从一个字到一首诗

1. 在“试听室 → 分组对听”选切韵四声。听“東、董、凍”时注意调形，听“啄”时留意入声尾。可以换声线、看音高曲线或按字检索五千字表。
2. 在“自主拟音”从字表取音，或直接输入 <code>pa pʰa ta tʰa ka kʰa</code>。空格分音节，末尾可写五度调值。保存自己的方案，逐句试听或导出 MP3。长稿按段处理，不再设 12 音节上限。
3. 在“诗词创作”选择五言、七言、六种词牌或自由诗。可自行填词，也可选主题在本机起稿。核对多音字，补齐缺音，再导出 MP3 或宣纸、墨色、朱砂三种样式的 PNG 诗笺。

<p align="center">
  <img src="android/screens/frequency.png" width="30%" alt="试听室里的五千字表"/>
  <img src="android/screens/verse-ipa.png" width="30%" alt="《桑中》文献上古音逐字标音与播放高亮"/>
  <img src="android/screens/tempo-export.png" width="30%" alt="《过桥》单独选择 MP3 导出速度"/>
</p>

### 读音和版本差别

两版沿用 [SkTTS 1.0 Beta](https://github.com/ShokouP/ShokouTTSv0.5/releases/tag/v1.0.0-beta) 的权重，单音节用 R110，三首预制诗读用 R116 classic。应用另做读式解析、时长与调形控制及本地拼接。自由创作按音节和停顿朗读，未模拟连读变调。格律提示检查句式、字数和部分叠句，平仄与押韵仍需作者核对。合成读音只供比较历史语音假设。

两版都含许思莱上古与后汉音、文献上古音、切韵、唐宋音及中原音韵。个人研习版另含王力上古音、郑张尚芳、白一平与沙加尔、李方桂、白一平 1992 系、许氏混编、周法高、金理新及两组斯塔罗斯金资料。**王力的中古切韵方案两版都有。** 详见[两版的资料和许可范围](compare/other-sources.md#个人研习版)。

五千字按现代词频和各版可选读音独立选取，至少有一项候选才入选。两表共有 4,917 字。单个方案会有空缺，字表外材料仍可检索。[音库结构与复查方法](recordings/beta/)说明音频组数和字数的关系。

## 五个入口

| 先查什么 | 能进一步核对什么 |
|---|---|
| 水 | 听普通话单音节，再听上古、中古、近古三段合成示意。点分期名称可以查看原拟式和不同方案。 |
| 行 | 依韵书、反切和音韵地位分读。同一字在两部韵书出现的次数不能直接当成读音数。 |
| 學 | 《中原音韵》整理表有两条记录。与按中古地位推导的结果分开比较。 |
| 清青、冬終 | 在“证据核对”选东汉声训。看看为什么用声音解释词义并不要求两个字同音。 |
| 貳 | 比较同一译名在《道行般若經》三处的版本差异，查看对韵尾 *-ts 的新提案。 |

## 公开版的材料

- [比较词表](compare/)含 31 份来源、577 个来源内样本、278,330 个词形。另有按 250 个基本概念选编的[独立比较页](compare/compare-250.html)。
- [字音、辞书和佛典资料](compare/other-sources.md)包括许思莱两表 7,662 个字头、20,114 个拟音读项，103,070 个汉字资料条目，42,721 条双语记录，125,597 条 CC-CEDICT 记录和 409 条佛典译音。
- [上古材料分期](periods/)含八组文献说明，以及 271 条译名和 521 对声训。[中古与近古](periods/late/)含 42,568 个韵书字次的七栏分析、《中原音韵》整理表 5,877 条记录和另行标明的模型推导。原表里的词义、说明、音位、音值各有用途。
- [点读](recordings/)保留 1,694 段普通话真人单音节、79 段其他语言真人录音和 4 段合成讲解。v1.3.1 公开点读版另含 37,484 段拟音与 30 段预制诗读。按整条原式匹配的 3,274 种文献上古音读式对应 10,142 条记录。
- [证据核对](research/)可查字头对应、反例和筛选条件。另有[声训异韵对逐行核查](periods/notes.md)与[译名版本校勘](research/han/)。
- [汉末佛典译音校记](research/han/indic.md)保留 409 条底表和 123 条校记。检索 TG427，可对照梵语校读 vijñānānantyāyatana、原表短写与犍陀罗语 ayadana。[下载逐行校勘表](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-indic-1.3.0.csv)。

## 构建与复查

[Android 与离线单页构建说明](android/README.md)提供两条复现路径。已有公开点读版 APK 时，只用 Python 3.10 以上版本的标准库即可在仓库根目录生成同版离线单页。

    python android/browser/build.py --apk HanZang-open-1.3.1.apk

从源码构建 Android 时，用 <code>python web/build.py</code> 生成基础数据页，再用公开点读版 APK 或[独立音库](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-voices-1.3.0.zip)接入 v1.3.0 音库。基础页保留上一版数据格式，最终单页为 <code>dist/HanZang-open-1.3.1.html</code>。[旧版复现工具](tools/replay/)仍可用于核查 1.2.0。

## 署名与许可

本次许可变更起，一安（ShokouP）有权授权的原创程序、文档和研习文字采用 [MIT + NO CLAUDE 1.0](LICENSE)（`LicenseRef-MITNC-1.0`）。该许可允许查看源码，第 2 节排除 Anthropic, PBC 及条款界定的其他主体，不符合 OSI 的开源定义。复制或再分发适用部分时请保留版权声明、许可条款和第 2 节。详见[上游 1.0 固定文本](https://github.com/the-shop/mitnc/blob/c60939f0d38bcd3368c16680de33d2cf96adb87a/LICENSE)。

- **既有许可**　[原 MIT 全文和署名](LICENSE-MIT.txt)保留 ShokouP 与 Historical Linguistics Lab contributors 的声明。其他贡献者的代码继续按原许可使用。此前依 MIT 或 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 等条款获得的授权继续有效，已发布版本和旧版材料仍按随附条款使用。
- **另有来源的内容**　第三方材料、单列许可的内容以及权属未明确的部分均不改授。请分别查阅[两部研习本](books/)、[比较词表](compare/)、[字典与语料](compare/other-sources.md)、[分期底表和代码](periods/late/)、[录音与合成示意](recordings/)和[南岛资料](austronesian/)的说明。应用内“说明与来源”还列出字体、程序组件等许可。

报告转录疑点时请附字头、资料名、行号和可核对的出处。
