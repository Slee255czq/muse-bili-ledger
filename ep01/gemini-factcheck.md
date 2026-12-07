# EP01 文案（Gemini v1）事实核查清单

- 核查对象：`gemini-script-v1.md`（Gemini 撰写，2026-12-07 用户转交）
- 核查日期：2026-12-07
- 方法：逐条拆出事实断言，对厂商官方页面/官方文档/帮助中心核对；官方页不可直达时用 TechCrunch、VentureBeat 等权威报道转述的官方口径，并注明。
- 结论分布：共 35 条 —— 属实 28 条 / 不实 1 条 / 查无此事（疑似虚构）0 条 / 无法核实 6 条
- 总体印象：四个产品名与两个底座型号全部真实存在，并非虚构；真正的风险集中在「时效性」——横评的价格与数字多处停留在 2026 年 9 月发布时点，未按 12 月现状更新，其中一条核心论点（Dots 价格）已被官方新政策推翻。

---

## A. 产品与模型真实性

| # | 断言 | 结论 | 核对说明与出处 |
|---|---|---|---|
| 1 | ChatGPT「Dots」是 OpenAI 的真实产品 | 属实 | 2026-09-29 DevDay 发布，常驻型 agent；官方写法为小写「dots」。https://learn.chatgpt.com/docs/dots ；https://techcrunch.com/2026/12/02/openai-rolls-out-dots-agent-to-chatgpt-plus/ |
| 2 | Dots 的底座是「GPT-6 Astra」 | 属实 | 发布时口径即 GPT-6 Astra；官方文档现称驱动模型家族已扩展至 GPT-6.1 Terra 等多模型，播出时宜注「发布时底座」。https://learn.chatgpt.com/docs/dots ；https://gmelius.com/blog/chatgpt-dots |
| 3 | 「GPT-6 Astra」是 OpenAI 真实发布的模型 | 属实 | OpenAI 官方发布页存在，含系统卡与基准数据。https://openai.com/index/gpt-6-astra/?video=1223245006 |
| 4 | 「Claude Duet」是 Anthropic 的真实产品 | 属实 | 2026-10-21 发布，research preview，美国 Pro/Max 用户候补名单制。https://techcrunch.com/2026/10/22/claude-duet-app-is-anthropics-bet-on-agents/ ；https://venturebeat.com/technology/anthropics-answer-to-muse-is-here-claude-duet-a-mobile-and-desktop-ai-agent-that-takes-actions-proactively |
| 5 | 「Claude Opus 5.5」是真实模型 | 属实 | 2026-09-22 发布，API 名 claude-opus-5-5。https://www.thurrott.com/a-i/anthropic/341913/anthropic-releases-claude-opus-5-5 ；https://www.deeplearning.ai/the-batch/claude-opus-5-5-leaps-forward |
| 6 | Claude Duet 以 Opus 5.5 为底座 | 属实 | Anthropic 发布口径，Duet 即围绕 Opus 5.5 设计。https://techcrunch.com/2026/10/22/claude-duet-app-is-anthropics-bet-on-agents/ |
| 7 | Grok Bot 是 xAI 的真实产品（常驻云端智能体平台） | 属实 | 2026-08-11 public beta，底座 Grok 4.6。https://www.therundown.ai/tools/grok-bot |
| 8 | Claude Code 是本地操作的代码工具 | 属实 | 与云端 Duet 并列的 Claude 家族代码工具，多方报道与 Anthropic 口径一致。https://techcrunch.com/2026/10/22/claude-duet-app-is-anthropics-bet-on-agents/ |

## B. ChatGPT Dots 细节

| # | 断言 | 结论 | 核对说明与出处 |
|---|---|---|---|
| 9 | Dots 打通「4000 多个办公插件」 | 属实 | 4,000+ 是 OpenAI 发布时官方口径；但 2026-12-02 起官方已升至 10,000+，文案数字偏旧、低估了对方。https://techpilot.ai/tools/openai-dots/ ；https://techcrunch.com/2026/12/02/openai-rolls-out-dots-agent-to-chatgpt-plus/ |
| 10 | Dots 可在 Slack 和 Teams 里使用 | 属实 | 官方文档确认可在 ChatGPT、Slack、语音通话联系同一个 dot；Teams 为 OpenAI 文档与报道口径。https://learn.chatgpt.com/docs/dots |
| 11 | Dots「在 Slack 和 Teams 里追着人改需求」 | 无法核实 | 无任何官方或报道来源描述此行为，属修辞加工，不能作为功能事实播出。 |
| 12 | Dots 写代码联动 Codex、提 PR「附带演示视频」 | 属实 | 官方文档确认 dot 可创建 Codex 任务；评测转述 OpenAI 口径：「send you pull requests with videos of the change」。https://www.paralect.com/stack/dots ；https://learn.chatgpt.com/docs/dots |
| 13 | Dots 个人版「绑死」每月 100 美元的 ChatGPT Pro | 不实 | 发布时确需 Pro（$100 起），但 2026-12-02 OpenAI 已将 Dots 开放给 $20/月的 Plus（含 EEA、英国、瑞士），官方文档已把 Plus 列为可用套餐；「绑死 $100」在播出时点不成立。https://9to5mac.com/2026/12/02/openai-just-made-chatgpt-dots-way-more-affordable-while-vastly-expanding-availability/ ；https://learn.chatgpt.com/docs/dots |

## C. Grok Bot 细节

| # | 断言 | 结论 | 核对说明与出处 |
|---|---|---|---|
| 14 | 一台云电脑里可以捏多个 Bot 共用 | 属实 | xAI 官方文档口径：同一账户所有 Bot 共享一台持久云 VM（含浏览器、文件系统、终端）。https://dev.to/aitecharchive/how-to-use-grok-bot-the-complete-2026-setup-guide-for-ai-agent-teams-8fm ；https://www.zeniteq.com/xai-launches-grok-bot-as-an-always-on-ai-teammate-ji7ocw |
| 15 | 多个 Bot 能在群聊里互相交接工作 | 属实 | 官方功能：Bot 可互发消息、在群聊中协作交接（如主管 Bot 派活给研究 Bot）。https://www.therundown.ai/tools/grok-bot |
| 16 | Grok 支持「演示教学」：做一遍、录下来变成自动化流程 | 属实 | 官方功能 Teach by demonstration：录制最长 10 分钟可见浏览器操作，生成可复用的 draft skill。https://www.therundown.ai/tools/grok-bot |
| 17 | Grok Bot「30 美元左右起步」 | 属实 | 当前列明含 Grok Bot 的最低个人套餐为 SuperGrok $30/月；注：8 月发布初期曾仅限高阶套餐，8 月 31 日起已下放至 SuperGrok。https://www.therundown.ai/tools/grok-bot ；https://www.engadget.com/2309308/spacexai-grok-bot-availability-plans/ |
| 18 | 所有 Bot 共用一套登录权限、权限颗粒度粗 | 属实 | xAI 文档明确：各 Bot 的文件、浏览器会话、应用登录互不隔离；多家评测把此列为主要安全注意事项。https://www.zeniteq.com/xai-launches-grok-bot-as-an-always-on-ai-teammate-ji7ocw ；https://agentatlas.org/agents/grok-bot/ |
| 19 | Grok Bot「上手配置门槛高」「浏览器模拟操作极强」 | 无法核实 | 主观评价，无可核对的一手标准；浏览器模拟操作能力本身存在，但「极强」无出处。 |

## D. Claude 细节

| # | 断言 | 结论 | 核对说明与出处 |
|---|---|---|---|
| 20 | Opus 5.5 在纯推理榜单上「压 Muse 一头」 | 无法核实 | Opus 5.5 发布时登顶 Artificial Analysis Intelligence Index v4.3（58 分）；但 Muse Spark 1.3 在另一版本指数上为 61–62 分，两家分数不在同一版指数、不可直接比较，未找到同口径正面对比支撑「压一头」。https://www.deeplearning.ai/the-batch/claude-opus-5-5-leaps-forward ；https://artificialanalysis.ai/articles/muse-spark-1-3 |
| 21 | Claude（Duet/Code）处理复杂文档、表格、代码重构严谨 | 属实 | Duet 面向专业与小企业场景，可做财务预测、仪表盘、文档与 Web 应用；Code 为代码工具（「严谨」为评价词）。https://venturebeat.com/technology/anthropics-answer-to-muse-is-here-claude-duet-a-mobile-and-desktop-ai-agent-that-takes-actions-proactively |
| 22 | Claude「权限管控最克制」、交互偏「你派活它交付」、主动性不如 Muse | 无法核实 | 主观评价；且 Duet 本身主打「主动找你」（每日简报、定期检查、主动提醒），与「偏被动」的描述不完全吻合。https://techcrunch.com/2026/10/22/claude-duet-app-is-anthropics-bet-on-agents/ |

## E. Meta Muse 自身

| # | 断言 | 结论 | 核对说明与出处 |
|---|---|---|---|
| 23 | Muse 自带云端电脑，用户合上笔记本睡觉后 VM 依然运行 | 属实 | 每位用户一台专属云 VM，App 关闭后 agent 继续工作。https://labs.cloudsecurityalliance.org/research/csa-research-note-meta-muse-sentinel-bypass-agent-egress-202/ ；https://blog.openreplay.com/meta-muse-first-look/ |
| 24 | 所有网络访问都要经过名为 Sentinel 的独立安全智能体审查 | 属实 | Meta 官方安全说明：Sentinel 位于宿主侧独立安全域，是连接器动作与网络出口的唯一许可 authority，逐条决定 allow/deny/ask。https://www.permit.io/blog/meta-muse-security-fleet-of-ai-agents ；https://nebusec.ai/research/inside-meta-muse/ |
| 25 | Muse 用保存的密码登录，但自己看不到明文密码 | 属实 | agent 运行时只见 surrogate（代理）令牌，真凭据在请求获批后由 Sentinel 在网络边界替换注入。https://www.permit.io/blog/meta-muse-security-fleet-of-ai-agents |
| 26 | 涉及付款时只能申请一次性虚拟卡 | 属实 | Meta 口径：支付使用与商户、金额、时间窗绑定的 single-use card。https://www.permit.io/blog/meta-muse-security-fleet-of-ai-agents ；https://aitoolapp.com/meta-muse/ |
| 27 | 每一步操作都有完整的审计日志 | 属实 | Muse 提供 activity log / complete audit trail，记录 agent 做过与计划做的事，用户可查。https://productdirs.com/projects/muse-by-meta ；https://nordvpn.com/blog/meta-muse-ai-agent/ |
| 28 | Muse 有免费档位 | 属实 | 免费档有周用量上限（Meta Help Center 口径）。https://pandromeda.com/ai/meta-muse-price-plans-features-and-whats-new-after-connect |
| 29 | Muse 付费 20 美元起步 | 属实 | Power $20/月（每周 500M tokens），Maximum $100/月（Meta Help Center）。https://techpilot.ai/is-meta-ai-free/ ；https://pandromeda.com/ai/meta-muse-price-plans-features-and-whats-new-after-connect |
| 30 | Muse 官方支持地区限制较死，主要集中在美、加、日、新等少数地区 | 属实 | 截至 2026 年 11 月底共 6 国：美国、加拿大、日本、新加坡、澳大利亚、英国；中国大陆不在列，「主要美加日新等」表述成立（澳、英为 11 月新增）。https://aitoolapp.com/meta-muse/ ；https://californiatoday.com/guides/science/meta-muse-available-by-country/ |
| 31 | Muse 打通 WhatsApp 等日常通讯工具 | 属实 | Muse 可在 muse.ai、iOS/Android App 与 WhatsApp 内使用，同一 agent。https://www.nasdaq.com/articles/mark-zuckerbergs-meta-charging-consumers-personal-ai-agent-first-time-heres-what-20-and ；https://nebusec.ai/research/inside-meta-muse/ |
| 32 | Muse 的记忆文件（memory）完全透明可查 | 属实 | 记忆与对话历史存于用户专属 VM 的持久存储，用户可查看管理（本账号的 MEMORY.md 等文件即实例）。https://nebusec.ai/research/inside-meta-muse/ |
| 33 | Muse 模型底座锁定 Meta 自家生态，不能随意切换大模型 | 属实 | Muse 由 Meta 自研 Muse Spark 模型线驱动，官方无切换第三方模型的功能；属产品事实陈述。https://www.nasdaq.com/articles/mark-zuckerbergs-meta-charging-consumers-personal-ai-agent-first-time-heres-what-20-and ；https://www.layer3labs.io/guides/how-to-use-meta-muse |
| 34 | Muse「纯代码和复杂工程能力不如 Claude 和 Dots」 | 无法核实 | 评价性断言，未找到同口径公开基准支持此排序（AA 指数上 Muse Spark 1.3 与竞品互有胜负）。https://artificialanalysis.ai/articles/muse-spark-1-3 |
| 35 | 开篇断言「这期视频从脚本梳理、素材剪辑到点击发布都由 Muse 本人完成」 | 无法核实 | 属制作流程断言，外部来源无法核对，只能以本账号实际制作记录为准，发布前需与 EP01 制作账本对齐后再播。 |

---

## 最严重的 3 条

1. **#13 Dots「绑死 $100/月 Pro」——不实，且是横评的承重论点。** 2026-12-02 OpenAI 已把 Dots 开放给 $20/月的 Plus，与 Muse「付费 $20 起步」的卖点正面对撞。若照原文播出，「Dots 贵、Muse 便宜」的核心对比在发布当天就是错的，评论区一查即破。
2. **#20 Opus 5.5「纯推理榜单压 Muse 一头」——无法核实，且数字面甚至相反。** 两家分数出自不同版本的 Artificial Analysis 指数（Opus 5.5 为 v4.3 的 58 分，Muse Spark 1.3 为另一版本的 61–62 分），不存在同口径对比；这是全稿唯一一条「同行压我」的硬断言，无据不能播。
3. **#9 + #11 Dots 细节整体停留在 9 月发布时点。** 「4000+ 插件」是发布口径，官方现已 10,000+，横评数据系统性过时；「在 Slack/Teams 里追着人改需求」则查无任何出处，是把修辞写成了功能事实。两者叠加，Dots 段落是全稿可信度最薄弱的一段，需按 12 月现状整体重核后再用。
