# v1.3.0 高频字点读音库

[下载独立音库](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-voices-1.3.0.zip) · [逐块校验值](manifest.json) · [Android 构建与验证](../../android/) · [五千字对照表](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-5000-1.3.0.csv)

安装 APK 或打开离线 HTML 即可点读。独立音库供构建者复用，普通读者无需另装。压缩包中的 631 个数据块与公开点读版 APK 内相应数据逐一匹配。没有个人版增补词表、真人录音或模型权重。

## 读音、字头和音频

每组包含同一简式和调值条件的男声、女声各一段。一个字可有多项选读，多个字或多种体系也可能共用一组音。音库还包括发音对照、音段拼接和导读示例所需的音节，因此不能按字头数乘以方案数估算录音量。

| 范围 | 公开点读版 | 个人研习版 |
|---|---:|---:|
| 字头 | 5,000 | 5,000 |
| 拟音方案 | 12 | 22 |
| 所有方案均有候选的字头 | 3,830 | 926 |
| 男女声成对的读音 | 18,742 | 31,203 |
| 单音节示意 | 37,484 | 62,406 |
| 文献上古音可点读的原表记录 | 10,142 | 10,259 |
| 预制诗读 | 30 | 30 |
| 真人录音 | 1,773 | 1,773 |
| 合成导听 | 4 | 4 |

[两版来源](../../compare/other-sources.md)各有差别。字序以 jieba 0.42.1 的词条频次为权重，累计 GB2312 汉字权重、归并简繁，按频次降序，同分按码位排序。原始前五千字中，公开点读版有 280 字、个人研习版有 197 字未匹配到可选读音，分别顺延补足。该字序是现代词频近似值，不能用来推断古代的字频。公开点读版 60,000 个字头与方案组合中有 56,446 格含候选。逐字表区分可读与缺音，存疑条目仍须核查。

## 模型、调形与读法

- 使用 [SkTTS 1.0 Beta](https://github.com/ShokouP/ShokouTTSv0.5/tree/db7803a495ec3532cec9c60ab9dd4b5472b79c9a/sktts) 发布权重。单音节沿用 R110，三首预制诗读沿用 R116 classic。本版未重新训练。三百音中每组的原示范声线和三首全诗的六段录音与上游发布文件逐字节相同。
- 新增示意经读式解析、时长和音高控制、编码后入库。公开点读版有 300 段原示范、37,182 段 R110 GPU 结果及 2 段同权重 CPU 结果。女声 kɪ、qɪ 采用局部周期定位调整。女声 tʃɒ、tʃɔ 两组的送气声学线索仍需人工辨听。
- 入声、分期和各家调类须结合原表解释。无指定词调的读式保留自然音高波动，不能凭曲线倒推某套上古调值。不同方案的同名调类未必有同一音高。
- 自主拟音可复用整音节、调整调形或拼合音段。自写诗稿按字音、句读和停顿导出，不推导句中变调。MP3 为 24 kHz、单声道、96 kbps。

## 分块结构

1. <code>data/histidx.gz</code> 含方案、读式、音节 ID、分期字段及高频字表。ID 从 0 开始。对编号 i，男声和女声的全局位置依次为 2i 和 2i+1。
2. <code>data/s0000.gz</code> 起按 64 个位置分块。解压后各项为 Base64 编码的 WAV 或 Ogg Opus。<code>data/f000.gz</code> 起每 1,024 个位置记录有声段和音高轨迹。
3. <code>data/studio13.gz</code> 包含音段、对照示例和许可。<code>data/j0.gz</code> 至 <code>data/j5.gz</code> 各收全诗一段、分句四段。三个题目为《登鹳雀楼》《春晓》和《江雪》。
4. [验证脚本](../../tests/verify130.py)逐块检查清单、读音索引、声线数、文件格式、诗读与许可。浏览器端的实际播放和导出测试见[单页说明](../../android/browser/)。

## 来源与许可

自有部分按 [LicenseRef-MITNC-1.0](../../LICENSE) 提供。第三方来源和既有授权保留，详见包内声明、[SkTTS 资料清单](https://github.com/ShokouP/ShokouTTSv0.5/blob/db7803a495ec3532cec9c60ab9dd4b5472b79c9a/sktts/SOURCES.md)、[真人录音](../README.md)、[文献上古音](../../research/pboc/)与[韵书数据](../../periods/late/)。字序计算所用 [jieba](https://github.com/fxsjy/jieba) 适用 [MIT](jieba-MIT.txt)，Copyright (c) 2013 Sun Junyi。程序及原词典未打入 APK。MP3 编码器独立采用 [LGPL-3.0](../../android/vendor/)。
