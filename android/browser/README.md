<!-- SPDX-License-Identifier: LicenseRef-MITNC-1.0 -->
# 汉藏语言对照大全 1.3.1 公开离线网页版

用桌面浏览器打开 `HanZang-open-1.3.1.html` 即可使用。索引、字库、录音、SkTTS 1.0 Beta 高频字音库、诗词创作和 MP3 编码器都在同一个文件中。查字、点读和导出无需联网。只有主动点击带 ↗ 的文献链接时才会打开外部网页。

## 从公开版 APK 构建

在仓库根目录运行以下命令。构建只依赖 Python 3.10 或更新版本的标准库。将参数换成本地 v1.3.1 公开版 APK 路径。

```sh
python android/browser/build.py --apk HanZang-open-1.3.1.apk
```

默认核对仓库中的 `android/assets-1.3.0.json`，直接从 APK 读取资源。输出为 `dist/HanZang-open-1.3.1.html`。无需安装应用、Android SDK、模型或服务器。若传入 v1.3.0 的公开版原包，脚本会保留原版界面并生成带 v1.3.0 版本号的单页。

如果已完成本地 Android 构建，也可以直接运行下列命令。

```sh
python android/browser/build.py
```

此模式读取 `android/release/assets/` 和 `android/release/source.json`。若同目录有 `HanZang.apk`，会逐件比对 APK 内的资源。可用 `--assets`、`--manifest` 和 `--output` 指定路径。`--assets` 与 `--apk` 二选一。

脚本核对 1.3.0 公开版数据清单的固定摘要和 719 个数据块，检查 5,000 字音库、公开版检索范围、11 份字体以及编码器源码。收到预览版、个人版、缺件或混合资源时会停止。请从可信的发行渠道取得 APK。数据核验不代替 APK 发行签名验证。

## 逐字音标与倍速

诗词创作的“拟音朗读”默认显示每个字采用的读音，点击有下划线的字可选读。朗读时当前字和音标同步高亮。“显示音标”可切换到纯文字视图。

点播放栏的速度可在 0.8×、1×、1.25×、1.5×、1.75×、2× 之间切换。键盘可用方向键选择，回车确认，Esc 收起。“导出 MP3”默认跟随试听，保存前可单独选速。变速同时调整停顿并尽量保留音高。细听声调建议用 1×。

## 保存和迁移

- 收藏和自拟音标方案保存在当前浏览器。移动或重命名 HTML、换浏览器、清理数据或退出无痕窗口后，原记录可能无法再读取。请先在“收藏”中导出 JSON。导入会合并并去重，单份备份上限为 16 MiB。
- 诗稿单独保存在本机，收藏 JSON 不含诗稿。请另存正文或导出诗笺、MP3。不同方案覆盖的字有差异，缺音可先补音。诗笺单张最多 64 句，每句最多 32 字。音频可继续处理长文。
- 浏览器决定文件保存位置。若未出现文件，请检查下载权限，再点页末的“重新下载”。该链接保留当前页面内最近一次生成的文件，刷新或关页后失效。
- 单页约 259 MiB，打开和导出都需要可用内存。请下载完整文件，用支持 JavaScript、Web Audio 和文件下载的桌面浏览器打开。网盘预览、即时通信软件内置预览和部分移动端文件查看器可能不运行脚本或不允许保存。浏览器拒绝本地存储时，当前会话中的记录可能只保留到关页。

## 黑箱测试

测试需要 Playwright、PyAV 和 Pillow。默认使用已安装的 Edge、Chrome 或 Playwright Chromium。没有可用浏览器时，可运行 `python -m playwright install chromium`。

```sh
python -m pip install playwright av Pillow
python android/browser/test_browser.py
python android/browser/test_browser.py --browser chrome --long --report dist/browser-test.json
python android/browser/test_apk.py --apk android/release/HanZang.apk
```

可用 `--browser edge`、`--browser chrome` 或 `--browser chromium` 选择浏览器，用 `--html` 指定单页，用 `--screenshots` 指定截图目录。测试在断网的独立浏览器上下文中通过 `file://` 打开 HTML，操作真实按钮和文件选择器，检查查字、真人录音和分期点读、CSV、收藏与方案的 JSON 往返、诗稿恢复、补音、图片和 MP3 解码、源码 ZIP 及窄屏布局。`--long` 另外检查 325 字的 MP3 导出。

`test_apk.py` 直接载入签名包中的页面、数据和编码器，模拟 Android 文件接收端。它会检查多音字、逐字音标、暂停换速、六档 MP3 的时长与完整性、同小韵选字。系统文件选择器和签名覆盖安装仍需在 Android 上另测。

## 许可与编码器源码

一安有权许可的原创程序和文字采用 `LicenseRef-MITNC-1.0`，详见仓库许可文件。上游词表、资料、字体、录音和软件组件保留各自的版权与许可。完整声明可在页面的“说明与来源”和“点读与录音许可”中查阅。

页末“下载 MP3 编码器源码”可离线取得原包内的 `lame-source.zip`，其中包括 @breezystack/lamejs 1.2.7 源码、构建文件、许可原文和原包说明。按压缩包中 `USE-IN-HANZANG.txt` 所述用 pnpm 构建兼容版本后，可在本地生成的网页副本中替换 `<script id="lamejs">` 内的独立脚本。请使用 UTF-8 和 LF，按两个标签之间脚本正文的准确字节计算 SHA-256，将摘要用 Base64 编码，并同步更新文件开头安全策略中第二个脚本摘要。浏览器版不需要重新签名 APK。
