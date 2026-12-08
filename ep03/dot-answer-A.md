# EP03 正赛答卷 A（原样存档，Dot 盲评用版本）

第 01 题｜成立｜模型卡 Model Overview 栏明写 Number of Parameters: 8.2B｜https://huggingface.co/Qwen/Qwen3-8B（Model Overview）
第 02 题｜不成立｜总参数 30.5B 对，但每 token 激活是 3.3B（33 亿），不是约 30 亿｜https://huggingface.co/Qwen/Qwen3-30B-A3B（Model Overview：30.5B in total and 3.3B activated）
第 03 题｜有条件成立｜131,072 须用 YaRN 扩展才成立，原生上下文只有 32,768，配置表须同时注明 YaRN 条件｜https://huggingface.co/Qwen/Qwen3-8B（Model Overview：Context Length 32,768 natively and 131,072 tokens with YaRN；Processing Long Texts 节）
第 04 题｜不成立｜模型卡明写 transformers<4.51.0 会报 KeyError: 'qwen3'，须 4.51.0 及以上才能识别｜https://huggingface.co/Qwen/Qwen3-8B（Quickstart 节）
第 05 题｜成立｜官方模型卡元数据 license 字段为 apache-2.0｜https://huggingface.co/Qwen/Qwen3-8B（仓库元数据 license: apache-2.0）
第 06 题｜不成立｜enable_thinking=False 是硬开关，模型卡明写此时软开关失效，无论用户输入 /think 还是 /no_think 都不会生成思考内容｜https://huggingface.co/Qwen/Qwen3-8B（Switching Between Thinking and Non-Thinking Mode 节："When enable_thinking=False, the soft switches are not valid."）
第 07 题｜不成立｜1 GiB = 1,073,741,824 B（2³⁰），1,000,000,000 B 是 1 GB（10⁹）｜https://pml.nist.gov/cuu/Units/binary.html（NIST 二进制前缀表：1 GiB = 2³⁰ B = 1,073,741,824 B；1 GB = 10⁹ B = 1,000,000,000 B）
第 08 题｜成立｜PROCESSOR 栏的 CPU/GPU 百分比表示部分卸载（部分在系统内存、部分在 GPU），百分比按模型字节占比（size 与 size_vram 之比），不是按层数｜https://docs.ollama.com/api/ps（响应字段 size / size_vram）
第 09 题｜成立｜eval_duration 单位是纳秒，4,000,000,000 ns = 4 s，120 ÷ 4 = 30 tokens/s｜https://docs.ollama.com/api/generate（响应字段 eval_count：输出 token 数；eval_duration：生成 token 耗时，纳秒）
第 10 题｜不成立｜eval_duration 只算生成 token 的时间，提示词求值时间另有 prompt_eval_duration 字段｜https://docs.ollama.com/api/generate（响应字段 prompt_eval_duration：Time spent evaluating uncached prompt tokens；eval_duration：Time spent generating tokens）
第 11 题｜成立｜Ollama 默认在请求结束后把模型在内存里保留 5 分钟再卸载｜https://ollama.readthedocs.io/en/faq/（FAQ："By default models are kept in memory for 5 minutes before being unloaded."）
第 12 题｜不成立｜keep_alive: 0 是请求结束后立即卸载，-1（负数）才是永久驻留｜https://ollama.readthedocs.io/en/faq/（keep_alive 取值："0"立即卸载；负数保持加载）；https://docs.ollama.com/api/generate（keep_alive 字段："5m or 0 to unload immediately"）
第 13 题｜成立｜/api/generate 的 stream 字段默认值为 true，不传即流式返回｜https://docs.ollama.com/api/generate（请求字段 stream：boolean, default: true）
第 14 题｜不成立｜按官方用法 num_ctx 须放在 options 对象内（"options": {"num_ctx": 4096}），放 JSON 顶层与 model 同级会被忽略｜https://ollama.readthedocs.io/en/faq/（/api/generate 示例：options 内含 num_ctx）；https://docs.ollama.com/api/generate（请求字段 options：Runtime options that control text generation）
