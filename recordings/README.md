# 点读素材

[v1.3.0 的公开音库与构建说明](beta/)列出 SkTTS 1.0 Beta 预制音频、调形控制和诗读。查字播放预置录音，自主拟音还可从本地音段拼合读式。相同的发音示意可由多项记录共用。音标、韵类、音位分析与历史音值的证据需要分开核查。

## 真人录音

**Audio-CMN (CCBYSA-4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez.**

从 [Audio-CMN 固定版本](https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8/64k) 选取 1,694 个现成的普通话音节。汇编采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。其中 1,584 个来自 Wang Chen、Lopez Hugo、Vion Nicolas 的 zh_syllabs（Copyright © 2013，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)），另 110 个来自卡昂大学录音资料（Copyright © 2009 Yue Tan，[CC BY-SA 3.0 US](https://creativecommons.org/licenses/by-sa/3.0/us/)）。保留上游 MP3 字节，调整文件名和索引，播放器可跳过起始静音。多音节词按条目所附拼音逐音节播放，缺一音就不播。普通话单音节不能展现真实语流中的变调。

其余 79 段为缅语、藏语、斯高克伦语和曼尼普尔语的选录。原文件保留不变。[逐条署名、来源、方言信息、许可证与调整说明](credits.json)与音频一起分发。按词头和语种匹配，不能自动套在同义的调查词形上。

## 旧版 v1.2.0 预制拟音

v1.2.0 使用 [SkTTS v0.7.0](https://github.com/ShokouP/ShokouTTSv0.5/releases/tag/v0.7.0) 重新制作拟音。可用[离线复现工具](../tools/replay/)重建读式、导出尚未支持的组合或逐块复核音频。底表见[各子库](../compare/other-sources.md)、[分期方案](../periods/late/)和[文献上古音](../research/pboc/)。

35,789 组方案与拟式共用 14,594 个历代拟音编号。播放时显示相应的方法。下表中的计数以音频编号为单位。

|方法|编号数|制作方式|
|---|---:|---|
|D|109|与已核对的简式完全相符，整音节由 OC26D 路径合成|
|A|3,726|按规则控制音段与基频，以 OC26D 校正元音末端的韵尾频谱，再用神经声码器重合成|
|R|10,759|保留规则音的音段与时长，用神经声码器和规则波形混合生成|

另有 101 段整音节示意供 PBOC 的 376 条记录使用。两部分合计 14,695 个音频位置，按 MP3 完整字节去重得到 14,341 段。音频复用不代表拟式之间有亲缘关系。

新生成示意中一安（ShokouP）有权许可的原创部分适用 [LicenseRef-MITNC-1.0](../LICENSE)。既有 v0.5.0 规则示意的 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权继续有效。Nulll 的 PBOC 26.11.21、粵音資料集叢和 Conneau 等的 Google FLEURS 依 CC BY 4.0 署名。其他训练材料、转写、录音和组件保留各自许可，详见[发音资料、署名与处理](https://github.com/ShokouP/ShokouTTSv0.5/blob/v0.7.0/oc26d/SOURCES.md)。

- 许氏 OCM 的帽号只记 A 类，后汉的上标调类不指定声调曲线。未知前辅音、存疑成分或省略段在单条播放时另加提示。
- 中古前三栏采用不同标调体系。高本汉的 ꞉ 与王力的角标按调类处理，只有潘悟云栏按五度调号模拟相对升降。唐、宋附标不直接转成调值。北宋底层音位与元代的两个音位栏只显示。
- 预制音频只是一种音段实现。存在咽化、卷舌、复辅音时序和音长近似。点击慢放会降低音高。播放时自动平衡示意音的响度，不改存档音频。不要把一条录音对应的多个拟式算为相互独立的证据。

## 讲解

四段普通话导听为项目原创文稿，用 MiniMax 预制。播放器明确标出 AI 合成。随包保存带有生成标记的原始返回音频，不提供用户自定义合成接口。文稿与所用模型见 [guide.json](guide.json)。请保留原始生成标识，相关服务条款见 [MiniMax 开放平台协议](https://platform.minimax.cn/protocol/user-agreement)。

## 按编号提取文件

音频内容块均为 gzip 压缩的 JSON 数组，每项为一个完整文件的 Base64。真人索引见 [human.json](human.json) 中的 `items`，每项保存原名和 SHA-256。第 i 项位于 h 开头的三位编号分块中，块号为 i 整除 32，下标为 i 除以 32 的余数。拟音索引为 `history/histidx.gz`，每项依次是音频编号、演示音段、注释编号、保留状态。按 `batch` 分块，块名前缀 v。`modes` 按音频编号存放生成方式。`pboc` 独立映射简式与 `history/pbvoice.gz` 的数组下标，编号从 0 开始。录音、文字和程序的许可分别适用。
