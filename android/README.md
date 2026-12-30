# 汉藏语言对照大全 · Android v1.3.1

[v1.3.0 签名原包](https://github.com/ShokouP/historical-linguistics-lab/releases/tag/v1.3.0) · [桌面离线单页](browser/) · [音库](../recordings/beta/)

| 版本 | 包名 | 方案 | 升级方式 |
|---|---|---:|---|
| 公开点读版 | <code>org.hanzang.atlas.open</code> | 12 | 对应 v1.3.0 公开点读版 |
| 个人研习版 | <code>org.hanzang.atlas</code> | 22 | 对应 v1.3.0 个人研习版 |

Android 8.0 起可安装，建议更新系统 WebView。包名不同，可并装。升级时选原包名直接安装，卸载会清除本机记录。收藏和自拟方案可从“收藏”导出 JSON。诗词草稿独立保存，迁移前请另存正文或诗笺。

APK 不请求系统权限。内置词表、音频和字体可离线使用。外部原典链接转交给系统浏览器。MP3 与 PNG 由本地程序生成，保存时选择系统文件位置。长文 MP3 分块编码，不限 12 音节。设备存储和 WebView 可用内存仍会影响长文处理。

## 试听与导出

在“诗词创作 → 拟音朗读”“自主拟音”和“试听室”可预选速度。点读其他条目时，点底部播放器的倍速即可改速。可选 0.8×、1×、1.25×、1.5×、1.75×、2×。播放中换速从当前读音继续，暂停期间换速仍保持暂停。选择保存在本机。

“导出 MP3”默认沿用试听速度，可为这一次导出单独选速。非原速文件名标明倍速。读音与停顿一起按比例伸缩，1× 沿用原音。其他档位使用波形相似性叠加法（WSOLA）保留音高，快速转折、塞音和极短韵尾可能有局部差异。细听音值请用 1×。MP3 编码有少量首尾填充，时长会略有出入。

“显示音标”默认开启。字下是当前实际取用的读式，改选多音字、补音或切换取音方案后同步更新。单击带下划线的字可选读，缺音字可直接补音。上古音未指定词汇声调的读式仍不标调。

可用 `node tests/tempo13.cjs` 检查变速时长、保调、去除前置留白和声道对齐。完整界面测试见[浏览器说明](browser/)。

## Windows 构建公开点读版

使用 PowerShell 7、Python 3.10+、JDK 17 或 21、Node.js 及 esbuild。Android SDK 需含 platform 36、build-tools 36.0.0。设置环境变量 `ANDROID_HOME` 与 `JAVA_HOME`，确保 `python.exe`、`node.exe` 和 `esbuild.exe` 能从 PATH 调用。也可设置 `ESBUILD` 指向 esbuild.exe 的完整路径。

本版验证使用 esbuild 0.25.12。公开构建只需要发布页中的一个输入文件。首选 [HanZang-voices-1.3.0.zip](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-voices-1.3.0.zip)，也可使用 [HanZang-open-1.3.0.apk](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-open-1.3.0.apk)。将任一文件保留原名放在仓库根目录的 dist 目录中，保持压缩状态。或者在构建命令中用 <code>-VoiceSource</code> 指定该文件的路径。

在仓库根目录执行下列命令。

    python.exe web/build.py
    pwsh -NoProfile -File android/build.ps1
    python.exe tests/verify.py --apk android/release/HanZang.apk
    python.exe android/browser/build.py

第一步生成兼容早期数据整理流程的基础页 <code>dist/atlas.html</code>。第二步从基础页保留 88 个数据块，载入 631 个 v1.3.0 新块，合并 <code>h5/</code> 的界面与音频处理源码，编译后签名。第三步校验基础页和新包的全部数据块、37,484 个单音节及 30 段诗读，检查 LAME 源码与项目许可。最后一步可选，生成 <code>dist/HanZang-open-1.3.1.html</code>。也可按[单页说明](browser/)直接从 v1.3.1 公开版 APK 构建 HTML。

构建器先比对[输入清单](../recordings/beta/manifest.json)固定的 SHA-256，再按文件名读取和校验数据。附加参数 <code>-AssetsOnly</code> 只生成资源和数据清单。个人研习版增补资料仅随该版原 APK 提供，收录范围见[材料清单](../compare/other-sources.md#个人研习版)。

## 签名和本地验证

输出在 `android/release/HanZang.apk`。脚本用 aapt2、javac、d8、zipalign 和 apksigner 编译及验签。未指定外部签名目录时，首次运行在 `android/signing/` 生成本地签名密钥，并以 Windows 当前账户保护签名口令。此目录不得提交。已有签名材料时，可用 `ATLAS_SIGNING_DIR` 指向仓库外含 `atlas-release.p12` 和 `password.dpapi` 的现有目录。需由保护口令的同一 Windows 账户运行，缺少任一文件会中止。用自己的密钥构建的包与项目发行包签名不同。更换签名前请在应用内导出收藏。发布者的密钥不随仓库分发。

v1.3.0 已在 Android 11 和 15 的 x86_64 模拟器测试两个包从各自 v1.2.0 覆盖安装、保留收藏、储存及恢复自拟方案、女声播放、系统文件选择器写入 MP3 和 PNG、恢复诗稿。桌面版的独立离线测试见[浏览器说明](browser/)。[发布验证摘要](https://github.com/ShokouP/historical-linguistics-lab/releases/download/v1.3.0/HanZang-1.3.0-validation.json)附两版证书指纹与检查结果。

## 许可

一安（ShokouP）有权许可的原创部分采用 [LicenseRef-MITNC-1.0](../LICENSE)。其他贡献者的[原 MIT 许可](../LICENSE-MIT.txt)及既有授权保留。第三方数据、字体、代码与录音见[主说明](../README.md#署名与许可)和应用内“说明与来源”。

MP3 编码器 [@breezystack/lamejs 1.2.7](https://github.com/shijinyu/lamejs/tree/1fb0ef5fa177413107e2e107d054a9b994e3f79c) 保持独立，采用 LGPL-3.0。随附[对应源码、版权、许可及构建说明](vendor/lame-source.zip)。可对该库作修改、兼容替换和为调试改动所需的逆向工程。自行编译兼容版本后，将 <code>android/vendor/lamejs.js</code> 替换为对应脚本，同步提供该版本源代码，再用自己的密钥构建。
