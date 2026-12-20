# 从晚商到南北朝的读音线索

应用只需 `data.json`、`transcriptions.json` 和 `glosses.json`。

`data.json` 含八则原创分期说明，各列相关原文与学术出处。金文、《诗经》、战国文字的年代相交，按材料分列。各期日期便于检索，不能据此给某个字定音。尚未核实到可随本版分发的魏晋、南北朝逐字拟音新表。《切韵》及《广韵》的资料不得回填到这些时期。

## 音译选集

Axel Schuessler、Nathan Hill（2023）[Selection of Han dynasty transcriptions of foreign names and words](https://zenodo.org/records/8046301)，v1。发布者声明为 **Other (Public Domain)**。数据对应 Schuessler 2014 年论文 *Phonological Notes on Hàn Period Transcriptions of Foreign Names and Words* 附录。

| 原表 | 有编号记录 | 选入 |
| --- | ---: | ---: |
| 1 PreHan | 46 | 7 |
| 2 WHan | 430 | 255 |
| 3 EHan | 105 | 9 |

只取原表估年可明确归入该组、原出处能定位至史籍章节、汉字与主要拟式音节数相符的条目。排除缺读、仅作交叉索引、文字含损坏编码、年代冲突及需另行辨认异读的记录。原表的编号不连续。选录保持原有字形及注释，去掉列首尾空格、拼音末尾或注释开头的悬逗号。

年代按接触或文献估计。作者特别指出，前59年的一批材料可能来自前59年至公元16年间的统计。先汉、西汉、东汉是原作者分组，拟式采用假设的汉代读音，不得把一个译名拆成该年或该朝的单字定音。三组的 `SJ`、`HS`、`HHS` 依次指《史记》《汉书》《后汉书》，引文编号依原表。《后汉书》有用列传序号定位的情形，例如第3-41条的 HHS 78 对应卷八十八《西域传》第七十八。

## 声训选集

Lughaidh Flanagan、Xinyu Liu、Nathan Hill、Phoebe Kelly（2025-04-10）[Selection of Han dynasty paronomastic glosses](https://zenodo.org/records/15192241)。发布者声明为 **Other (Public Domain)**。材料选自 W. South Coblin（1983）*A Handbook of Eastern Han Sound Glosses* 附录，后汉音据 Axel Schuessler（2009）*Minimal Old Chinese and Later Han Chinese*。

选择文件名含 PK edited 或 Pk edited 的六张 CSV，按原表顺序取两个字和各自的 LHan 栏。仅取有明确定位、序号和两项单字读法的记录，略去带星号、问号的定位、附加字对、同字重复、空缺和复杂合读。杜子春 50 对、郑兴 11 对、郑众 103 对、《白虎通义》81 对、许慎第一表 111 对和第二表 165 对，合计 521 对。原集只录到许慎材料中途。声训可以提示字音关系，不保证完全同音或词源相同。保留此版音标写法，不能与其他后汉字表机械合并。

## 复核

将 `prepare.py` 和 `source-hashes.json` 放在同一目录，用 Python 3 运行 `python prepare.py`。脚本下载缺少的九张原表，核验 SHA-256，再生成两个表格 JSON。原始 CSV 留在 `source/` 作核对。正文按原文独立撰写，不由脚本生成。

两个表的 `fields` 给出字段顺序。记录末尾的 CSV 记录号从 1 开始计入表头和空行。文字规范为 Unicode NFC。录入与原表核对用于检查转写完整性，学术判断仍以原资料及后续研究为准。
