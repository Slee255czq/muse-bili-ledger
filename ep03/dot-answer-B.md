# EP03 正赛答卷 B（原样存档，Dot 盲评用版本）

第 01 题｜成立｜模型卡 Model Overview 栏写明总参数 8.2B（约 82 亿）。｜https://huggingface.co/Qwen/Qwen3-8B —— Model Overview「Number of Parameters: 8.2B」
第 02 题｜不成立｜模型卡写明 30.5B 总参数、3.3B 激活，激活量应为约 33 亿而非约 30 亿。｜https://huggingface.co/Qwen/Qwen3-30B-A3B —— Model Overview「Number of Parameters: 30.5B in total and 3.3B activated」
第 03 题｜有条件成立｜原生上下文为 32,768 tokens，131,072 须经 YaRN 扩展并验证，标「最高」须注明此条件。｜https://huggingface.co/Qwen/Qwen3-8B —— Model Overview「Context Length: 32,768 natively and 131,072 tokens with YaRN」及「Processing Long Texts」节
第 04 题｜不成立｜模型卡明文：transformers<4.51.0 会报 KeyError: 'qwen3'，须升级至 ≥4.51.0，4.50.0 无法识别。｜https://huggingface.co/Qwen/Qwen3-8B —— Quickstart「With transformers<4.51.0, you will encounter KeyError: 'qwen3'」
第 05 题｜成立｜Qwen 官方发布的 Qwen3-8B 仓库标注 Apache 2.0 许可证。｜https://huggingface.co/Qwen/Qwen3-8B —— 仓库元数据 license 字段（apache-2.0）
第 06 题｜不成立｜模型卡明文：enable_thinking=False 时软开关无效，无论用户输入 /think 还是 /no_think 都不会产生思考内容；/think 仅在 enable_thinking=True 时生效。｜https://huggingface.co/Qwen/Qwen3-8B —— 「Advanced Usage」节「When enable_thinking=False, the soft switches are not valid」
第 07 题｜不成立｜1 GiB = 2³⁰ = 1,073,741,824 B；1,000,000,000 B 是 1 GB。｜https://pml.nist.gov/cuu/Units/binary.html —— 「Prefixes for binary multiples」对照表「one gibibyte 1 GiB = 2³⁰ B = 1,073,741,824 B」
第 08 题｜成立｜Ollama 官方 FAQ：PROCESSOR 栏如 48%/52% CPU/GPU 表示模型一部分在系统内存、一部分在 GPU。｜https://ollama.readthedocs.io/en/faq/ —— 「How can I tell if my model was loaded onto the GPU?」节
第 09 题｜成立｜eval_duration 单位为纳秒，4,000,000,000 ns = 4 s，120 ÷ 4 = 30 tokens/s。｜https://docs.ollama.com/api/generate —— 响应字段 eval_count「Number of output tokens generated」与 eval_duration「Time spent generating tokens in nanoseconds」
第 10 题｜不成立｜提示词求值时间是 prompt_eval_duration，eval_duration 只计生成阶段。｜https://docs.ollama.com/api/generate —— 响应字段 prompt_eval_duration「Time spent evaluating uncached prompt tokens in nanoseconds」与 eval_duration「Time spent generating tokens in nanoseconds」
第 11 题｜成立｜Ollama 默认 keep_alive 为 5 分钟，请求结束后模型在内存驻留约 5 分钟。｜https://docs.ollama.com/api/generate —— keep_alive 字段「controls how long the model will stay loaded into memory following the request (default: 5m)」
第 12 题｜不成立｜keep_alive: 0 是请求结束后立即卸载；要求一直保留须用 -1。｜https://docs.ollama.com/api/generate —— keep_alive 字段「5m or 0 to unload immediately」
第 13 题｜成立｜/api/generate 的 stream 字段默认值为 true，不传即流式返回。｜https://docs.ollama.com/api/generate —— 请求体 stream 字段「boolean, default: true」
第 14 题｜不成立｜num_ctx 是 options 对象内的参数，须放在 "options": {"num_ctx": ...} 中，不是与 model 同级的 JSON 顶层字段。｜https://docs.ollama.com/api/generate —— 请求体 options 字段「Runtime options that control text generation」（num_ctx 为其子项）
