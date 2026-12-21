# 汉藏语言对照大全 · Android 公开版

新版安装包名为 `org.hanzang.atlas.open`。清单不申请系统权限。APK 自带数据、字体与音频，WebView 只读取应用资源。查读时不接入合成服务。点来源链接会把所选地址交给外部浏览器。导入导出走 Android 系统文件选择器。

## Windows 本地构建

使用 PowerShell 7、Python 3.10+、JDK 17 或 21、Node.js 及 esbuild。Android SDK 需含 platform 36、build-tools 36.0.0。设置环境变量 `ANDROID_HOME` 与 `JAVA_HOME`，确保 `python.exe`、`node.exe` 和 `esbuild.exe` 能从 PATH 调用。也可设置 `ESBUILD` 指向 esbuild.exe 的完整路径。

在仓库根目录运行以下命令。最后一条在子进程启动构建，以保留当前窗口的工作目录。

```powershell
python.exe web/build.py
python.exe tests/verify.py
pwsh -NoProfile -File android/build.ps1
```

输出在 `android/release/HanZang.apk`。脚本用 aapt2、javac、d8、zipalign 和 apksigner 编译及验签。未指定外部签名目录时，首次运行在 `android/signing/` 生成本地签名密钥，并以 Windows 当前账户保护签名口令。此目录不得提交。已有签名材料时，可用 `ATLAS_SIGNING_DIR` 指向仓库外含 `atlas-release.p12` 和 `password.dpapi` 的现有目录。需由保护口令的同一 Windows 账户运行，缺少任一文件会中止。用自己的密钥构建的包与项目发行包签名不同。更换签名前请在应用内导出收藏。发布者的密钥不随仓库分发。

只有资源发生变更且本地已有相同版本的编译产物时，可给构建命令追加 `-AssetsOnly`。通过 `python.exe tests/verify.py --apk android/release/HanZang.apk` 对比 APK 中的资源与公开 HTML。Android 8.0 起可安装，建议更新系统 WebView。

脚本和应用代码中一安（ShokouP）有权授权的原创部分采用 [LicenseRef-MITNC-1.0](../LICENSE)。其他贡献者的[原 MIT 许可](../LICENSE-MIT.txt)及旧版授权保留。构建后的“说明与来源”列有项目和上游组件的许可。数据、字体和录音分别遵照[主说明](../README.md#署名与许可)所列来源。
