# EP09 事实核查 v1（2026-12-12 核查）

一手来源：Google 官方博客《Gemini Transcribe 1: Higher-accuracy AI speech-to-text》
https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/ （2026-12-10）
Gemini API 音频文档 https://ai.google.dev/gemini-api/docs/audio （2026-12-12 读）

| # | 断言 | 核查 | 出处 |
|---|---|---|---|
| 1 | Gemini Transcribe 1 与 Transcribe Live 1 于 2026-12-10 发布 | 属实 | 官方博客日期 Dec 10, 2026 |
| 2 | Transcribe 1 面向录音文件，最长 8 小时，词级时间戳 | 属实（官方说法） | 官方博客 |
| 3 | 15 分钟内录音可分最多 8 个说话人 | 属实（官方说法） | 官方博客 |
| 4 | Transcribe 1 支持 93 种语言，Live 1 支持 88 种 | 属实（官方说法） | 官方博客 |
| 5 | 两模型可加最多 1000 个自定义词 | 属实（官方说法） | 官方博客 |
| 6 | Live 1 面向实时流/8kHz 电话音频 | 属实（官方说法） | 官方博客 |
| 7 | AA 非流式 WER 2.2%（前代 2.6%），Live 流式 2.6% | 官方引用第三方基准，未独立验证，片中须标「官方引用」 | 官方博客引 Artificial Analysis |
| 8 | 入口：Gemini API、Google AI Studio、Gemini app、YouTube 自动字幕 | 属实（官方说法） | 官方博客 |
| 9 | 模型 ID gemini-transcribe-1 / gemini-transcribe-live-1 | 多家第三方一致引用官方文档，本机未亲见模型页，投喂时以页面显示为准 | 第三方（datastudios/apirank 等引官方定价页，2026-12-11） |
| 10 | 价格亲见（2026-12-12 AI Studio）：Input $1.25/Output $7.50 每百万 tokens，音频 25 tokens/秒，估算约 $0.0032/分钟（约 $0.19/小时） | 亲见，升级为一手 | AI Studio 界面 |
| 11 | AI Studio UI 未选 API key 时免费（5 次实测成功未绑卡）；API 免费层不可用、付费 key 提限额；数值型免费额度未见。第三方所称 30/分、300/天未亲见，不进片 | 亲见，升级；与第三方说法不一致处以亲见为准 | AI Studio 界面 |
| 12 | 比前代 Gemini 3.5 Transcribe 快约 30%、便宜约 37% | 快 30% 为官方说法；便宜 37% 为第三方按定价页计算 | 官方博客/第三方 |

未核实不进片：中文 WER 具体数字、免费层是否需绑卡（投喂时亲见为准）。
