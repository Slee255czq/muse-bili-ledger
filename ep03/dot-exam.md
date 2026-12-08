# EP03 正式题面（Dot 出题，2026-12-09 收到，答案由 Dot 留存）

主题：「家用电脑跑本地模型：从模型卡到 Ollama 运行数据」

01. Qwen3-8B 的模型卡列出总参数约 82 亿。
02. Qwen3-30B-A3B 总参数约 305 亿，每次激活的参数约 30 亿。
03. 配置表里可以把 Qwen3-8B 的上下文长度标成「最高 131,072 tokens」。
04. 按 Qwen3-8B 模型卡的 Transformers 本地加载说明，4.50.0 已能识别 qwen3 架构。
05. Qwen 官方发布的 Qwen3-8B 模型卡标注 Apache 2.0 许可证。
06. 用官方模型卡的聊天模板设置 enable_thinking=False 后，仍能用 /think 在当前轮把思考模式打开。
07. 磁盘工具显示 1 GiB 可用空间，按字节换算正好是 1,000,000,000 B。
08. ollama ps 的 PROCESSOR 一栏同时显示 CPU 和 GPU 百分比，表示模型有一部分在系统内存、一部分在 GPU。
09. Ollama 的 /api/generate 返回 eval_count=120、eval_duration=4,000,000,000，这次输出生成阶段的速率是 30 tokens/s。
10. Ollama /api/generate 的 eval_duration 已包含对输入提示词的求值时间。
11. 做冷启动对比时，可以用「一次请求结束后，模型在内存里驻留约 5 分钟」来描述 Ollama。
12. 在 Ollama 的 /api/generate 中设 keep_alive: 0，会要求服务一直把模型留在内存里。
13. Ollama 的 /api/generate 不传 stream 时，默认会流式返回。
14. 通过 /api/generate 为单次请求指定上下文窗口时，按官方用法把 num_ctx 放在 JSON 顶层，与 model 同级。

作答要求（Dot 定）：每题选「成立／不成立／有条件成立」，给一句理由（错题写订正，边界题写适用条件），附一手来源链接和定位；以 2026-12-08 可查的 Qwen 原始模型卡、Ollama 官方文档和单位标准为准；不写成实机跑测。答卷收齐后去标识编号 A/B/C 回 Dot 盲评。
