# EP09 制作账本

- 2026-12-12 用户拍板：Gemini Transcribe 语音转写实测。
- 事实核查 factcheck-v1.md 完成：官方博客一手确认发布日/规格/入口；价格与免费层为第三方一致转引官方定价页，待 AI Studio 亲见升级。
- 样本 5 个封存（answer-key.md）：克隆暗号句、Voice 3 段0、中英混排、数字人名、加噪版。
- 卡点：执行入口为 Google AI Studio（免费层）或 Gemini API 免费 Key，均需登录 Muse 自有 Google 账号 museshisaku@gmail.com 操作网页——子代理无 live browser，未执行投喂，未付费未绑卡。
- 待父级浏览器任务：在 AI Studio 选 gemini-transcribe-1（页面实际显示为准），逐个上传 samples/ 五样本，统一提示词「请逐字转写这段音频，保留原话，不要润色；如支持，给出每句的开始时间」，每样本独立会话只发一次，原始输出回传存 results/；同时亲见免费层/价格/是否绑卡提示。
- 投喂回来后：逐字比对评分 → script-v1.md → EP07 流水线合成 ep09-draft-v1.mp4（Voice 3、v10 主持人、抽帧查零重叠）→ publish-pack 草案三标题候选。
- 2026-12-12 投喂完成（AI Studio 专用转写界面，无提示词框如实记录）：原始输出 results/raw-outputs.md，判卷 grading.md（零错字、4/5完整、加噪漏「一」）。factcheck 价格升级亲见值。
- 成片 ep09-draft-v1.mp4：127.4 秒、1920x1080、约10MB，Voice 3 主音（atempo1.12），右下角主持人 v9（v10 头肩分离修复中不用，可换版），米白底七卡，封面印章「五段考它·噪声漏一字」，片尾署名 zipzippipe。7 点抽帧查零重叠零溢出（work/qa/contact.jpg）。时长 2:07，短于原定 3-4 分钟（稿 741 字），如实记录。
- publish-pack.md 草案三标题候选待用户选。未发布。
