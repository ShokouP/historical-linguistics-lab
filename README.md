# 历史语言学研习库

<img src="android/icons/icon.svg" alt="写有水和藏文 ཆུ 的书页" width="96" align="right"/>

从一个字、一个词义或一条异文开始，核对汉藏语系的词表、拟音与原文。本仓库还收有 [汉藏和印欧研习读本](books/) 和 [南岛语比较资料](austronesian/)。

**[下载 Android 公开版](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.1.5/HanZang-open-1.1.5.apk) · [下载离线单页](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.1.5/HanZang-open-1.1.5.html) · [版本说明与校验值](https://github.com/ShokouP/historical-linguistics-lab/releases/tag/v1.1.5)**

Android 8.0 以上，建议使用较新的系统 WebView。电脑端将 HTML 保存到本地后用现代浏览器打开。词表、查读和音频均可离线使用。查阅标有 ↗ 的外部原典需要联网。公开版包名为 `org.hanzang.atlas.open`，可以与原个人研习版并存，收藏各自保存，可用 JSON 迁移。

## 1.1.5 更新

- [文献上古音](research/pboc/)收录 Nulll (PBOC / Philology-Based Old Chinese) 的 [26.11.21 版](https://github.com/Qwert-ly/xtext/releases/tag/26.11.21)，共 11,353 条记录，涉及 10,045 个字形。查“行”可分读四条字义，再点谐声域查看同域字。
- [汉末佛典译音校记](research/han/indic.md)保留 409 条底表。检索“识无边处”或 TG427，可以对照梵语校读 vijñānānantyāyatana、原表短写与犍陀罗语 ayadana。20 条记录校订梵语或巴利语，26 条以文献定位为主，21 条补充对照，56 条待考。[下载逐行校勘表](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.1.5/HanZang-indic-1.1.5.csv)可离线筛选。
- 1.1.5 沿用 1.1.0 的全部点读与读音索引。14,594 段拟音仍由 [ShokouTTS v0.5.0](https://github.com/ShokouP/ShokouTTSv0.5/tree/v0.5.0) 预制。PBOC 新条目用于查证与比较，未配新音。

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
- [点读](recordings/)有 1,694 段普通话真人单音节、79 段其他语言真人录音、14,594 段去重的拟音示意和 4 段 AI 合成普通话讲解。点读包只放固定音频。合成拟音用于比较假设，不表示古人实际发音已获确认。
- [证据核对](research/)可查字头对应、反例和筛选条件。另有[声训异韵对逐行核查](periods/notes.md)与[译名版本校勘](research/han/)。

本版逐字上古表仅收有明确再发布依据的资料。个人研习版另有部分授权范围不同的底表，公开版未附带这些表及其专有索引。印欧读本为本项目独立编写。南岛语目录保存已有的资料和查询程序。

## 构建与复查

在仓库根目录用 Python 3.10 或更高版本运行。默认构建只用标准库，所有输入都已在仓库中。

```sh
python web/build.py
python tests/verify.py
python research/han/check_review.py --csv dist/HanZang-indic-1.1.5.csv
python research/pboc/import_data.py --offline
```

输出为 `dist/atlas.html`。Android 工具链和签名方法见 [Android 构建说明](android/README.md)。[ShokouTTSv0.5](https://github.com/ShokouP/ShokouTTSv0.5) 是独立的规则式声学合成项目。阅读器不需要安装合成器，不接受自由文本合成，不调用外部语音服务。

## 署名与许可

原创程序采用 [MIT](LICENSE)，原创研习文字按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 署名 ShokouP，另有标明的部分依各自条款。词表、音频、字体、字典、原文例证和上游代码保留各自署名、版本及许可。请查看各目录说明和应用内“说明与来源”。报告转录疑点时请附字头、资料名、行号和可核对的出处。
