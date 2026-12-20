# 从公开拟式复现 1.1.0 的拟音

这个工具能独立生成点读索引和合成音频，并与[公开版 1.1.0](https://github.com/ShokouP/historical-linguistics-lab/releases/tag/v1.1.0) 的存档逐项比较。它只在制作者的电脑上运行。已经安装的应用不需要合成器、Python 或服务器。

## 先核对读式

准备本仓库与 [ShokouTTSv0.5 的 v0.5.0 源码](https://github.com/ShokouP/ShokouTTSv0.5/tree/97d2ba93a3ebdd1175e8c5415151ad558af5fa25)。下列命令假定它们在同一父目录下，当前目录是本仓库根目录。读式核对使用 Python 3.10+ 与 Node.js 18.17+，无需额外的包。

```sh
python tools/replay/replay.py ../ShokouTTSv0.5 --index-only
```

[plan.js](plan.js) 从两份上古与后汉表、中古六个音值栏和近古三个音值栏重建读式。它逐条比较方案、原式、音段、注记编号和音频索引。只显示音位的栏目不参与合成。共 35,789 组“方案与拟式”对应 14,594 个音频编号。编号不同也可能听起来一样，例如入声标记 ꜊ 在编号中保留，声学模型对它没有单独指定音高曲线。

解析器另有 106 个未支持的中古组合。其中潘悟云栏 29 种，北宋表层音值栏 77 种，涉及 1,563 个韵书字次与栏目组合。加上 `--output dist/index-check` 可在新目录中保存重建的索引与 `skipped.json`。目录已存在时程序自动退出，防止覆盖。

## 重做音频

完整核对需要能调用 libmp3lame 的 PyAV。以下为本次使用的版本，建议在独立 Python 环境中安装。

```sh
python -m pip install av==19.0.2 numpy==2.5.3
python tools/replay/replay.py ../ShokouTTSv0.5 --jobs 4 --output dist/reproduced
```

省去 `--output` 时只在内存中比较。每次从表格生成音段排程，调用引擎的 `render` 和 `toWav` 输出 24 kHz、单声道、16 位 PCM，随后以 32 kbit/s 编成 MP3。每块最多 140 段，最后一块有 34 段。脚本对比每段 MP3 和解压后的索引，再另报压缩文件是否相同。压缩库或编解码器版本差异可能改变字节。请先核实所用的运行环境。

在 Windows、Node.js 24.20.0、Python 3.12.10、PyAV 19.0.2、libavcodec 63.1.102、NumPy 2.5.3 下复查，14,594 段 MP3 与 105 个音频块及 1 个索引块均逐字节相同。每一段 PCM 以四字节小端长度开头，按块求 SHA-256，将各块的 32 字节摘要按编号依次连接，再求 SHA-256。所得摘要如下。

```text
a4544e622812b544b9315236761498f52d2c79ade447418547bcddda84106984
```

这项测试只说明固定程序和输入可以复现现有输出。音标的学术解释、音段的听辨效果和历史发音的可信度需要分别评价。工具不含训练权重或训练步骤。真人录音和四段 AI 普通话讲解的来源见[点读素材说明](../../recordings/)。
