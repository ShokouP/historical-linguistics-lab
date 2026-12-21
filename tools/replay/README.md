# 从公开底表复现 v1.2.0 的点读

应用和离线网页直接播放已制好的音频。只有重新制作用到 [SkTTS v0.7.0](https://github.com/ShokouP/ShokouTTSv0.5/releases/tag/v0.7.0)。下列命令均在汉藏仓库的 v1.2.0 根目录运行，假定把引擎发行包解压到相邻目录 `SkTTS-0.7.0-OC26D`。旧规则版复现步骤保存在 [v1.1.5](https://github.com/ShokouP/historical-linguistics-lab/tree/v1.1.5/tools/replay)。

## 单独核对索引

准备 Python 3.10+ 和 Node.js 18.17+。这一项只用标准库，不加载模型。

~~~sh
python tools/replay/replay.py ../SkTTS-0.7.0-OC26D --index-only --output dist/index-check
~~~

[plan.js](plan.js) 读取许氏上古和后汉两栏、中古六个音值栏及近古三个音值栏，重建方案、原式、音段、注记和编号。[replay.py](replay.py) 对比原索引，另用引擎的简式清单核对文献上古音记录。结果存入新目录。省略 --output 时只在内存中核对。

- 历代拟音 35,789 组方案与拟式对应 14,594 个编号。入声符号 ꜊ 参与编号，声学实现未指定独立音高曲线。
- `skipped.json` 列出无法处理的 106 种中古组合，潘悟云栏 29 种，北宋表层音值栏 77 种。这些位置只显示原式。
- `pboc.json` 列出 101 种整音节简式的独立下标。按原表复查共 376 条记录，涉及 374 个不同字形。

## 全量重建

编码端安装 PyAV 及 NumPy。推理端按[引擎依赖表](https://github.com/ShokouP/ShokouTTSv0.5/blob/v0.7.0/requirements.txt)安装。两端可以分别使用虚拟环境。命令中最后一段的路径换成推理端 Python 可执行文件的完整路径，两个环境共用同一解释器时省略 --python 及其值。

~~~sh
python -m pip install av==19.0.2 numpy==2.5.3
python tools/replay/master.py ../SkTTS-0.7.0-OC26D dist/oc26d-replay --workers 5 --python /path/to/inference/python
~~~

[master.py](master.py) 在新目录保存排程、PCM、基准 WAV 和 `encoded` 音频块。需要先比较索引时，也可用 `replay.py 引擎目录 --jobs 5 --output 新目录 --python 推理端解释器`。两种入口均会对每个音频块逐字节核对。输出目录已存在时会中止。

参考环境为 Windows x64、Node.js 24.20.0、编码端 Python 3.12.10、PyAV 19.0.2、NumPy 2.5.3，推理端 Python 3.10.20、PyTorch 2.12.1+cu130 的 CPU 路径、NumPy 2.2.6、SciPy 1.15.3、safetensors 0.5.2、PyWORLD 0.3.5。若系统已设全局 PYTHONPATH，可在运行编码脚本时使用 python -E，避免串用另一套环境的依赖。

24 kHz、16 位单声道 PCM 经 libmp3lame 编为 48 kbit/s 的 MP3。历代录音按 140 个一组生成 105 个块，最后一块有 34 个。另有 `pbvoice.gz` 和 `histidx.gz` 各一个。在参考环境仅用公开底表独立重建，107 个压缩文件完全一致。数值库、编解码器与压缩库版本可能影响逐字节复现。

该检查只检验索引和制作结果。声学效果、拟式的学术解释与实际历史音值需要分开评价。生成方式及适用许可见[点读素材说明](../../recordings/)。
