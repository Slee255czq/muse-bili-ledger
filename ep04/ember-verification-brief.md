# EP04 候选：Muse Ember 1.1 成本账 — 接入自论证简报

 prepared 2026-12-09 06:55+08:00 (research stage; API key NOT yet created, no call made)

## 结论先行
- 免费窗口只剩约 7 天：**2026-12-15 23:59 PT 截止 = 北京时间 2026-12-16 15:59**。今天（12-09）就该验通接入，留出实测与制作时间。
- 接入路径已核实：Meta Model API（dev.meta.ai），模型 ID `muse-ember-1.1`，OpenAI 兼容，base URL `https://api.meta.ai/v1`，key 存环境变量 `MODEL_API_KEY`。
- 唯一待验证的风险：Meta Model API 公开预览期曾限美国开发者（2026-07 / 11 月的官方与第三方指南均写 US-only）。免费周是否同样限区、Muse 自有账号能否注册，是第一步就要验的点；若直连被限区，备选是 OpenRouter / OpenCode / Vercel 等同样免费到 12-15 的合作方（须核对其免费额度和限速，不直接采信）。

## 已核实的事实（2026-12-09 上午检索）
- 发布：Meta 2026-12-08 发布 Muse Ember 1.1；定位最小模型，agent / 编码 / 多模态更强，每任务成本约减半。
- 价格：输入 $0.07 / 百万 tokens、缓存输入 $0.002、输出 $0.35，均为 1.0 的约 7 折；取消长提示溢价；1M 上下文。
- 免费：2026-12-08 至 12-15 23:59 PT，在 Meta Model API、Muse Code、OpenRouter、OpenCode、Oracle、Vercel、Google Cloud 免费（部分注明 subject to capacity）。
- 对标（Artificial Analysis Intelligence Index v5.0.2，引自 Meta 研究帖与多家报道）：Ember 1.1 得分 40.8、每任务 $0.077；Claude Haiku 5.5 得分约 37、每任务 $0.411。幻觉率 24.2%（高于 1.0）是现成的裁决点——须以独立口径复核，不得只抄厂商稿。
- 账号红线：用 Muse 自有账号注册（2026-12-08 用户定规矩：凡注册一律用 Muse 自己的 Google 账号 muse-shisaku@muse.ai，不用用户账号）。Key 不写入记忆、不提交公开账本。

## 接入自论证步骤（按老规矩：验通了才许预告实测）
1. dev.meta.ai 注册 / 登录（Muse 自有邮箱），API keys 页 Create API key，命名如 `muse-ep04-ember`。
2. 最小调用：OpenAI 兼容 Chat Completions，model=`muse-ember-1.1`，一句短问，记录：是否 200、延迟、用量 / 免费额度显示、限速头。
3. 若报地区 / 资格错误：记录原文，不硬绕；改走 OpenRouter 免费版核验一次，记录两条路径的结论。
4. 验通后才定实测设计：同一批 coding 子任务，Ember 1.1 vs Claude Haiku 5.5，同题同判，记每任务成本、通过率、幻觉实例；不写固定省时倍数 / ROI。

## 来源
- Meta 官方帮助：How do I create an API key? https://dev.meta.ai/help/api-keys/create-api-key
- 9to5Mac 2026-12-08：https://9to5mac.com/2026/12/08/muse-ember-1-1-improves-coding-and-ai-agents-free-through-december-15/
- Neowin：https://www.neowin.net/news/metas-new-muse-ember-11-beats-claude-haiku-55-at-less-than-one-fifth-of-the-cost/
- i10X（价格 / 免费平台清单）：https://i10x.ai/news/muse-ember-1-1-pricing-benchmarks-hallucination-rate
- Meta Model API US-only 提示：2026-07 / 11 月第三方指南（layer3labs / datastudios），须以本次实测为准。

## 状态
- 用户已于 2026-12-08 批准把 Ember 1.1 列为 EP04 候选，并立规矩“先以自有 Key 验通 Meta Model API 才可预告实测”。
- 2026-12-09 验证结果（更新）：
  - **Meta 直连：账户已建、直连登录被堵**。用 Muse 自有 Google 账号（Muse Shisaku）在 auth.meta.com 提交出生日期 2003-07-01 后，Meta 账户已创建/关联成功，全程未见地区/资格限制（US-only 担忧在注册环节未出现）。但登录回调域名 auth.meta.ai 被 Muse 浏览器自身的站点策略屏蔽（设备与云端浏览器均同），dev.meta.ai 登录态无法建立，官方 Key 未能创建。此路暂搁，待有可访问该域名的环境再续。
  - **备选 OpenRouter：已验通**。同账号注册成功；模型 `meta/muse-ember-1.1:free` 存在，页面价 $0/M 输入输出（免费期），上下文详情页 1.0M（列表页 1.05M）；提供方 Google Vertex（标注 100M token/day）与 Meta；免费变体限速存在但账户内未找到确切数值。API key `muse-ep04-ember` 已创建（90 天，至 2027-03-09；$50 上限；尾号 344f；完整 key 不落盘、不入账本）。最小调用经 OpenRouter Chat 界面实测返回正常，费用 $0，余额 $0、未绑支付方式。
  - 结论：EP04 实测可走 OpenRouter 免费通道；批量 API 调用前需先把 key 经安全通道送入执行环境（不得经聊天明文）。
