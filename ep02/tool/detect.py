#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
本机配置检测脚本（EP02 配套小工具《你的电脑能跑多大的模型？》）

隐私说明：本脚本只读取您本机的硬件配置（内存 / 显卡 / 硬盘可用空间），
不联网、不上传任何数据。只用 Python 3 标准库和各系统自带命令，不装任何东西。

它做的事：读出配置 → 在同目录生成「我的配置-已填好.html」（工具页的副本，
数值已写好）→ 用默认浏览器打开它。读不到的项目会明确打印「未能读取，
请手填」，不会编造数字。

用法：把本脚本与 model-fit-check.html 放在同一文件夹，然后：
  Windows：python detect.py（或 py detect.py）
  macOS / Linux：python3 detect.py
"""

import json
import platform
import re
import shutil
import subprocess
import sys
import webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent
TOOL_PAGE = HERE / "model-fit-check.html"
FILLED_PAGE = HERE / "我的配置-已填好.html"
GIB = 1024 ** 3


def run(cmd, timeout=15):
    """跑系统自带命令，失败返回 None（不抛错）。"""
    try:
        p = subprocess.run(cmd, capture_output=True, text=True,
                           timeout=timeout, errors="replace")
        if p.returncode == 0:
            return p.stdout
    except Exception:
        pass
    return None


# ---------------- 内存 ----------------

def read_ram_bytes():
    system = platform.system()
    if system == "Windows":
        try:
            import ctypes

            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [("dwLength", ctypes.c_ulong),
                            ("dwMemoryLoad", ctypes.c_ulong),
                            ("ullTotalPhys", ctypes.c_ulonglong),
                            ("ullAvailPhys", ctypes.c_ulonglong),
                            ("ullTotalPageFile", ctypes.c_ulonglong),
                            ("ullAvailPageFile", ctypes.c_ulonglong),
                            ("ullTotalVirtual", ctypes.c_ulonglong),
                            ("ullAvailVirtual", ctypes.c_ulonglong),
                            ("ullAvailExtendedVirtual", ctypes.c_ulonglong)]

            st = MEMORYSTATUSEX()
            st.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(st)):
                return int(st.ullTotalPhys)
        except Exception:
            pass
        return None
    if system == "Darwin":
        out = run(["sysctl", "-n", "hw.memsize"])
        if out and out.strip().isdigit():
            return int(out.strip())
        return None
    # Linux 及其它：/proc/meminfo
    try:
        for line in Path("/proc/meminfo").read_text().splitlines():
            if line.startswith("MemTotal:"):
                return int(line.split()[1]) * 1024  # kB -> bytes
    except Exception:
        pass
    return None


# ---------------- 显卡 ----------------
# 返回 list[dict(name, vram_bytes|None, source)]

def read_gpus():
    gpus = []

    # 1) NVIDIA 官方命令最准（Windows/macOS/Linux 通用）
    smi = shutil.which("nvidia-smi")
    if smi:
        out = run([smi, "--query-gpu=name,memory.total",
                   "--format=csv,noheader,nounits"])
        if out:
            for line in out.strip().splitlines():
                parts = [x.strip() for x in line.split(",")]
                if len(parts) == 2 and parts[1].replace(".", "").isdigit():
                    gpus.append({"name": parts[0],
                                 "vram_bytes": int(float(parts[1])) * 1024 * 1024,
                                 "source": "nvidia-smi"})
            if gpus:
                return gpus

    system = platform.system()
    if system == "Darwin":
        if platform.machine() == "arm64":
            # 苹果 M 系列：CPU/GPU 共用统一内存，没有独立显存
            return [{"name": "Apple Silicon GPU（统一内存）",
                     "vram_bytes": None, "source": "unified"}]
        out = run(["system_profiler", "SPDisplaysDataType"], timeout=30)
        if out:
            name = None
            for line in out.splitlines():
                line = line.strip()
                if line.startswith("Chipset Model:"):
                    name = line.split(":", 1)[1].strip()
                m = re.match(r"VRAM \(Total\):\s*([\d.]+)\s*(GB|MB)", line)
                if m and name:
                    val = float(m.group(1)) * (GIB if m.group(2) == "GB" else 1024 * 1024)
                    gpus.append({"name": name, "vram_bytes": int(val),
                                 "source": "system_profiler"})
        return gpus

    if system == "Windows":
        out = run(["powershell", "-NoProfile", "-Command",
                   "Get-CimInstance Win32_VideoController | "
                   "Select-Object Name,AdapterRAM | ConvertTo-Json -Compress"],
                  timeout=30)
        if out:
            try:
                data = json.loads(out)
                if isinstance(data, dict):
                    data = [data]
                for item in data:
                    name = item.get("Name") or "未知显卡"
                    ram = item.get("AdapterRAM")
                    gpus.append({"name": name,
                                 "vram_bytes": int(ram) if ram else None,
                                 "source": "CIM Win32_VideoController"})
            except Exception:
                pass
        return gpus

    # Linux 兜底：lspci 只能拿到显卡名字，拿不到显存
    out = run(["lspci"])
    if out:
        for line in out.splitlines():
            if "VGA compatible controller:" in line or "3D controller:" in line:
                gpus.append({"name": line.split(":", 2)[-1].strip(),
                             "vram_bytes": None, "source": "lspci（仅名称）"})
    return gpus


INTEGRATED_HINT = re.compile(
    r"intel|integrated|uhd graphics|iris|hd graphics|radeon graphics|apple",
    re.IGNORECASE)


def main():
    print("=== 本机配置检测（只读本机，不联网、不上传）===")
    result = {}   # 工具页参数：ram / vram / diskBytes / unified
    missing = []  # (项目, 手填建议)

    # 内存
    ram_b = read_ram_bytes()
    if ram_b:
        result["ram"] = round(ram_b / GIB)
        print(f"内存：{result['ram']} GB（读到 {ram_b / GIB:.1f} GiB）")
    else:
        missing.append(("内存", "Windows 看「任务管理器→性能→内存」；"
                                 "macOS 看「关于本机」；Linux 终端跑 free -g"))

    # 显卡 / 显存
    gpus = read_gpus()
    best = None
    for g in gpus:
        if g["vram_bytes"]:
            if best is None or g["vram_bytes"] > best["vram_bytes"]:
                best = g
    for g in gpus:
        vb = f"{g['vram_bytes'] / GIB:.0f} GB" if g["vram_bytes"] else "显存未知"
        print(f"显卡：{g['name']}（{vb}，来源 {g['source']}）")

    unified = None
    if gpus and all(g["source"] == "unified" for g in gpus):
        unified = 1
    elif best is not None:
        unified = 0
        result["vram"] = round(best["vram_bytes"] / GIB)
        print(f"显存：按最大的那张卡填 {result['vram']} GB")
        if best["source"].startswith("CIM") and result["vram"] >= 4:
            print("  提醒：这个显存值来自 Windows 系统信息（CIM），个别显卡"
                  "会被封顶在约 4 GB，请对着上面的显卡名核对一下，"
                  "不对就打开工具页手改。")
    elif gpus and all(INTEGRATED_HINT.search(g["name"]) for g in gpus):
        # 只有核显：内存和显存共用一个池子
        unified = 1
        result["vram"] = 0
        print("显存：只有核显，按「统一内存」处理（显存填 0，工具页勾统一内存）")
    else:
        missing.append(("显存", "有独立显卡就填它的标称容量（如 16）；"
                                 "只有核显就填 0 并在工具页勾「核显/统一内存」"))
    if unified is not None:
        result["unified"] = unified

    # 硬盘：工具所在盘的可用空间——直接传精确字节数，不先换算成 GB 取整
    # （网页按字节与文件体积比较；GB 取整会让 29,000,000,000 字节的盘被
    # 当成 27 GB 判错。显示时再换算成十进制 GB 约数。）
    try:
        free_b = shutil.disk_usage(str(HERE)).free
        result["diskBytes"] = int(free_b)
        print(f"硬盘可用空间（工具所在盘）：约 {free_b / 1e9:.1f} GB"
              f"（精确 {free_b} 字节，按字节传给工具页）")
    except Exception:
        missing.append(("硬盘可用空间", "看工具文件所在盘还剩多少 GB"))

    if missing:
        print("\n--- 以下项目未能读取，请打开工具页后手填 ---")
        for name, tip in missing:
            print(f"· {name}：未能读取。查法：{tip}")

    # 生成已填好的工具页副本并打开
    if not TOOL_PAGE.exists():
        print(f"\n没找到 {TOOL_PAGE.name}，请把本脚本和它放在同一文件夹再跑。")
        print("已读到的数值如下，也可以自己打开工具页手填：", result)
        return 1

    html = TOOL_PAGE.read_text(encoding="utf-8")
    prefill = {k: (True if k == "unified" and v == 1 else
                   False if k == "unified" else v)
               for k, v in result.items()}
    inject = "<script>window.PREFILL=" + json.dumps(prefill) + ";</script>"
    if "<body>" in html:
        filled = html.replace("<body>", "<body>\n" + inject, 1)
    else:
        filled = inject + html
    FILLED_PAGE.write_text(filled, encoding="utf-8")

    params = "&".join(
        f"{'diskbytes' if k == 'diskBytes' else k}="
        f"{1 if k == 'unified' and v else 0 if k == 'unified' else v}"
        for k, v in result.items())
    print(f"\n已生成：{FILLED_PAGE}")
    print("正在用默认浏览器打开它（数值已填好，打开就是结果）……")
    print(f"（也可以给原工具页地址后面加上 ?{params} 打开，效果相同；"
          "但有些浏览器对本地文件的参数支持不稳，所以默认打开上面那份已填好的副本。）")
    webbrowser.open(FILLED_PAGE.as_uri())
    return 0


if __name__ == "__main__":
    sys.exit(main())
