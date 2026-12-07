# 本机配置检测脚本（Windows 版）— EP02 配套小工具《你的电脑能跑多大的模型？》
#
# 隐私说明：本脚本只读取您本机的硬件配置（内存 / 显卡 / 硬盘可用空间），
# 不联网、不上传任何数据。只用 Windows 自带的 PowerShell 和系统命令，不装任何东西。
#
# 它做的事：读出配置 → 在同目录生成「我的配置-已填好.html」（工具页的副本，
# 数值已写好）→ 用默认浏览器打开它。读不到的项目会明确打印「未能读取，
# 请手填」，不会编造数字。
#
# 用法：把本脚本与 model-fit-check.html 放在同一文件夹，
# 右键本文件 →「使用 PowerShell 运行」；或在 PowerShell 里执行 .\detect.ps1
# （若提示禁止运行脚本，可执行：powershell -ExecutionPolicy Bypass -File .\detect.ps1）

$ErrorActionPreference = 'SilentlyContinue'
$here = $PSScriptRoot
if (-not $here) { $here = (Get-Location).Path }
$toolPage   = Join-Path $here 'model-fit-check.html'
$filledPage = Join-Path $here '我的配置-已填好.html'
$GIB = 1073741824.0

Write-Host '=== 本机配置检测（只读本机，不联网、不上传）==='
$prefill = [ordered]@{}
$missing = @()

# ---- 内存 ----
$ramBytes = (Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory
if ($ramBytes) {
    $prefill.ram = [int][math]::Round($ramBytes / $GIB)
    Write-Host ("内存：{0} GB" -f $prefill.ram)
} else {
    $missing += '内存：未能读取。查法：任务管理器 → 性能 → 内存'
}

# ---- 显卡 / 显存 ----
$gpus = @()
$smi = Get-Command nvidia-smi -ErrorAction SilentlyContinue
if ($smi) {
    $lines = & $smi.Source --query-gpu=name,memory.total --format=csv,noheader,nounits
    foreach ($line in $lines) {
        $parts = $line -split ','
        if ($parts.Count -eq 2) {
            $mib = 0.0
            if ([double]::TryParse($parts[1].Trim(), [ref]$mib)) {
                $gpus += [pscustomobject]@{ Name = $parts[0].Trim(); VramGB = [int][math]::Round($mib / 1024); Source = 'nvidia-smi' }
            }
        }
    }
}
if ($gpus.Count -eq 0) {
    foreach ($c in (Get-CimInstance Win32_VideoController)) {
        $gb = $null
        if ($c.AdapterRAM) { $gb = [int][math]::Round([uint64]$c.AdapterRAM / $GIB) }
        $gpus += [pscustomobject]@{ Name = $c.Name; VramGB = $gb; Source = 'CIM Win32_VideoController' }
    }
}
foreach ($g in $gpus) {
    $vb = if ($null -ne $g.VramGB) { "{0} GB" -f $g.VramGB } else { '显存未知' }
    Write-Host ("显卡：{0}（{1}，来源 {2}）" -f $g.Name, $vb, $g.Source)
}

$best = $gpus | Where-Object { $null -ne $_.VramGB } | Sort-Object VramGB -Descending | Select-Object -First 1
if ($best) {
    $prefill.vram = [int]$best.VramGB
    $prefill.unified = $false
    Write-Host ("显存：按最大的那张卡填 {0} GB" -f $prefill.vram)
    if ($best.Source -like 'CIM*' -and $best.VramGB -ge 4) {
        Write-Host '  提醒：这个显存值来自 Windows 系统信息（CIM），个别显卡会被封顶在约 4 GB，请对着上面的显卡名核对一下，不对就打开工具页手改。'
    }
} elseif ($gpus.Count -gt 0 -and ($gpus | Where-Object { $_.Name -notmatch 'Intel|Integrated|UHD Graphics|Iris|HD Graphics|Radeon Graphics|Apple' }).Count -eq 0) {
    # 只有核显：内存和显存共用一个池子
    $prefill.vram = 0
    $prefill.unified = $true
    Write-Host '显存：只有核显，按「统一内存」处理（显存填 0，工具页勾统一内存）'
} else {
    $missing += '显存：未能读取。有独立显卡就填它的标称容量（如 16）；只有核显就填 0 并在工具页勾「核显/统一内存」'
}

# ---- 硬盘：工具所在盘的可用空间——直接传精确字节数，不先换算成 GB 取整
# （网页按字节与文件体积比较；GB 取整会让 29,000,000,000 字节的盘被
# 当成 27 GB 判错。显示时再换算成十进制 GB 约数。）
$driveName = (Get-Item $here).PSDrive.Name
$freeBytes = (Get-PSDrive -Name $driveName).Free
if ($freeBytes) {
    $prefill.diskBytes = [int64]$freeBytes
    Write-Host ("硬盘可用空间（工具所在盘）：约 {0} GB（精确 {1} 字节，按字节传给工具页）" -f ([math]::Round($freeBytes / 1e9, 1)), $freeBytes)
} else {
    $missing += '硬盘可用空间：未能读取。查法：看工具文件所在盘还剩多少 GB'
}

if ($missing.Count -gt 0) {
    Write-Host ''
    Write-Host '--- 以下项目未能读取，请打开工具页后手填 ---'
    foreach ($m in $missing) { Write-Host ("· {0}" -f $m) }
}

# ---- 生成已填好的工具页副本并打开 ----
if (-not (Test-Path $toolPage)) {
    Write-Host ''
    Write-Host ("没找到 model-fit-check.html，请把本脚本和它放在同一文件夹再跑。")
    Write-Host ("已读到的数值如下，也可以自己打开工具页手填：{0}" -f ($prefill | ConvertTo-Json -Compress))
    exit 1
}
$html = [IO.File]::ReadAllText($toolPage, [Text.Encoding]::UTF8)
$json = $prefill | ConvertTo-Json -Compress
$inject = "<script>window.PREFILL=$json;</script>"
if ($html.Contains('<body>')) {
    $filled = $html.Replace('<body>', "<body>`n$inject")
} else {
    $filled = $inject + $html
}
[IO.File]::WriteAllText($filledPage, $filled, (New-Object System.Text.UTF8Encoding $false))

Write-Host ''
Write-Host ("已生成：{0}" -f $filledPage)
Write-Host '正在用默认浏览器打开它（数值已填好，打开就是结果）……'
Start-Process $filledPage
