# EP03 正赛答卷 C（原样存档，Dot 盲评用版本）

第 01 题｜成立｜模型卡写明总参数 8.2B，即 82 亿。｜https://huggingface.co/Qwen/Qwen3-8B，Model Overview 字段 Number of Parameters: 8.2B
第 02 题｜不成立｜订正：总参数约 305 亿无误，但每次激活的是 3.3B（约 33 亿），不是约 30 亿。｜https://huggingface.co/Qwen/Qwen3-30B-A3B-Base/blob/e83464818ac9c34eff308e817d2029535c9a71a9/README.md，Model Overview 字段 Number of Parameters: 30.5B in total and 3.3B activated
第 03 题｜有条件成立｜适用条件：仅在启用 YaRN（RoPE scaling）时可标 131,072 tokens；原生上下文长度是 32,768。｜https://huggingface.co/Qwen/Qwen3-8B，Model Overview 字段 Context Length: 32,768 natively and 131,072 tokens with YaRN；Processing Long Texts 节
第 04 题｜不成立｜订正：模型卡明说 transformers<4.51.0 会报 KeyError: 'qwen3'，4.50.0 不能识别 qwen3 架构，需 ≥4.51.0。｜https://huggingface.co/Qwen/Qwen3-8B，Quickstart 节
第 05 题｜成立｜模型卡 frontmatter 标注 license: apache-2.0。｜https://huggingface.co/Qwen/Qwen3-8B，README 前置元数据 license 字段
第 06 题｜不成立｜订正：模型卡明说 enable_thinking=False 时软开关无效，/think、/no_think 都不起作用；/think 只在 enable_thinking=True 时逐轮切换。｜https://huggingface.co/Qwen/Qwen3-8B，Advanced Usage 节 NOTE 段
第 07 题｜不成立｜订正：1 GiB = 2^30 = 1,073,741,824 B；1,000,000,000 B 是 1 GB（十进制），两者差约 7.4%。｜https://en.wikipedia.org/wiki/Binary_prefix，IEC 60027-2 / ISO/IEC 80000-13 表：gibi Gi = 2^30 = 1,073,741,824
第 08 题｜成立｜FAQ 原文：48%/52% CPU/GPU 表示模型一部分载入 GPU、一部分载入系统内存。｜https://ollama.readthedocs.io/en/faq/，"How can I tell if my model was loaded onto the GPU?" 节
第 09 题｜成立｜速率 = eval_count / eval_duration × 10^9 = 120 / 4,000,000,000 × 10^9 = 30 tokens/s。｜https://ollama.readthedocs.io/en/api/，Generate a completion 响应字段 eval_count / eval_duration 及速率公式
第 10 题｜不成立｜订正：eval_duration 只计生成响应所花时间，提示词求值时间是单独的 prompt_eval_duration 字段。｜https://ollama.readthedocs.io/en/api/，Generate a completion 响应字段 prompt_eval_duration / eval_duration
第 11 题｜有条件成立｜适用条件：仅默认配置下（keep_alive 默认 5m 且未被 OLLAMA_KEEP_ALIVE 或请求参数改动），模型在请求结束后约 5 分钟卸载。｜https://ollama.readthedocs.io/en/faq/，"How can I preload a model" 节：By default models are kept in memory for 5 minutes
第 12 题｜不成立｜订正：keep_alive: 0 是生成响应后立即卸载；一直留在内存要传负数（如 -1）。｜https://ollama.readthedocs.io/en/faq/，keep_alive 取值说明：'0' which will unload the model immediately；any negative number keeps the model loaded
第 13 题｜成立｜/api/generate 是流式端点，stream 字段默认 true，不传即按行流式返回。｜https://ollama.readthedocs.io/en/api/，Generate a completion：stream 参数 if false the response will be returned as a single response object
第 14 题｜不成立｜订正：num_ctx 不在 JSON 顶层，须放在 options 对象内，与 model 同级的只有 model、prompt、stream、keep_alive 等顶层字段。｜https://ollama.readthedocs.io/en/api/，Generate a completion 请求示例 options 字段（"options": {"num_ctx": ...}）
