# EP06 证据素材盘点（2026-12-11）

路径基准：`~/workspace/bilibili/ep06/`。状态：✅ 已有可用 / 🔧 已有需加工 / ❌ 缺，附补法。

## 逐幕素材

### 段0 开场
- ✅ 2.5D 小人：`../ep01/persona-preview.mp4`（抽帧/循环段）、`../ep01/persona-cutout.png`
- ✅ 人设原图：`live2d/persona-original.png`（署名 zipzippipe）
- ❌ 四步流程卡：合成时按 EP05 卡片版式新制（米白底 #FAF5EC）

### 段1 声线
- ✅ 参考段：`voice-clone/ref-voice3.wav` + `ref-transcript.txt`
- ✅ 克隆输出：`voice-clone/clone-output.wav`（8.52s）
- ✅ ASR 对照数据：`voice-clone/clone-asr-analysis.json`
- 🔧 A/B 双波形卡：ffmpeg showwavespic 生成两张波形图拼卡（合成时做，约 10 分钟）
- 🔧 ASR 置信度卡：从 json 摘 Muse 0.26 / Nano 0.12–0.48 上卡

### 段2 拆层双路
- ✅ 母图：`live2d/master-white.jpg`、`live2d/master-green.jpg`（864×1152）
- ✅ 部件组图 14 张：`live2d/sheets-raw/01–14*.jpg`
- ✅ 叠图质检：`live2d/qc-overlay-batch1.jpg`、`qc-overlay-batch2.jpg`、`live2d/channel-test-umbrella.jpg`（绿幕通道验证）
- ✅ See-through 产出：`live2d/seethrough_output.psd`（768×768、15 层）
- ❌ PSD 层面板截图：本机无 Photoshop；补法：Python psd-tools 读层名+逐层导出缩略图拼「层面板卡」（等效证据，注明为程序导出非软件截图），约 15 分钟。需 pip install psd-tools（免费）。
- 🔧 绿底采样卡：#00FE00 数值上卡即可，无需新素材

### 段3 金眼睛
- ✅ 代码：`live2d/muse-recipe/gold-eye.mjs`（特写截图合成时截）
- ❌ 蓝判据失效对照图：补法：脚本在母图上跑原蓝判据（b−r>32）生成标注图（右眼 0px、左眼挑染高亮），数据已在 assembly-log，制图约 15 分钟
- 🔧 母图眼部地标图：母图裁眼部+质心标注，合成时做

### 段4 返修实录
- ✅ 40 层版：`live2d/qa/contact-sheet.jpg`、`live2d/muse-sanity.png`
- ✅ 眉嘴对比：`live2d/qa/brow-mouth-before-after.jpg`
- ✅ 各版动作视频：`live2d/qa/motion-preview.mp4`（v1）及 v2–v9（720×1440、24fps、约 12.4–14.6s）
- ✅ 穿模放大：`qa/v5-folder-crop-30/200.jpg`、`qa/v7-neck-180.jpg`、`qa/v7-forearm-180.jpg`、`qa/v4-hands-crop.jpg`
- ✅ 透底验证：`qa/after-fix9/static-checker-head.jpg`、`static-black/white/checker.jpg`
- ✅ 八姿裁切拼图：`qa/after-fix8/crop-*.jpg`、`qa/after-fix9/crop-*.jpg`
- ❌ v1–v9 版本演进拼图：从各版视频同姿抽帧拼九宫格，ffmpeg+拼图约 15 分钟

### 段5 活过来
- ✅ 成品动作：`live2d/qa/motion-preview-v9.mp4`（14.6s）
- ❌ 参数滑杆实时操作录屏：见下方录屏方案，需新录约 20–30 秒素材
- ❌ 克隆声线开口口型对齐：配音合成后按波形驱动 mouthOpen 录一段（与上条同批录）
- 🔧 面捕演示（可选段）：管线已验通（见下），缺真人脸视频源；无源则用参数驱动演示替代，稿中未承诺面捕

### 段6 小结
- ❌ 成绩单卡/成本卡/片尾署名卡：合成时新制（EP05 版式）
- 🔧 账本仓 ep06 目录截图：存档后截

## 正式录屏方案评估（2026-12-11 本机实测）

现状：v1–v9 预览用「慢动作录制法」（Playwright record_video + 时间线放慢 4x + ffmpeg 加速还原），成片 24fps 可用，轻微步进感。正式成片要参数拖动+口型对齐，需更可控的方案。实测数据（headless Chromium + swiftshader，1100×1300 视口，dist 已 build，python http.server 4173）：

| 方案 | 实测 | 结论 |
|---|---|---|
| Xvfb + ffmpeg 实时录屏 | headless rAF 仅 **3.6 fps**（swiftshader 软件渲染） | ❌ 不可行，实时帧率差一个数量级 |
| Playwright 逐帧截图 | 1.79s/帧，336 帧（14s@24fps）约 10 分钟 | ⚠️ 能用但慢 |
| CDP Page.captureScreenshot（clip 650×1300） | **0.95s/帧**，336 帧约 5.3 分钟 | ✅ 可行 |
| canvas.toDataURL | 22ms/帧但返回空白（WebGL 无 preserveDrawingBuffer） | ⚠️ 需改渲染器加 preserveDrawingBuffer（AGPL 仓库我们已在改，一行）后才可用，届时最快 |

**推荐**：虚拟时间逐帧步进 + CDP 截图。注入 init script 接管 performance.now/requestAnimationFrame，按 1/24s 步进虚拟时钟并逐帧设参数（滑杆值/口型值由脚本时间线驱动），每步 CDP 截一帧，ffmpeg 合成 24fps。好处：真 24fps 无步进感、口型与配音波形逐帧对齐、参数拖动可脚本化复现（画面上滑杆同步动，证明活绑定）。成本：每 14 秒素材约 5–6 分钟渲染，可接受；芯飞云 8 核可并行分段。备选：沿用慢动作法（已验证、零开发），代价是步进感+口型对齐粗糙。

## 面捕演示验证（2026-12-11 本机实测）

- 环境：tts-lab venv 新装 mediapipe 1.3.0；系统缺 libEGL/libGLESv2，apt 装 libegl1+libgles2 后跑通（本机已装好）。
- 模型：FaceLandmarker（face_landmarker.task 3.7MB，已存 `facecap/`），官方 portrait 样图实测：**478 个关键点 + 52 个 blendshape**，单帧 48ms，连续 30 次约 **81 fps**（CPU）。
- 隐私点云证据图：`facecap/pointcloud-proof.png`（478 点云，无原图信息）。
- 人设图（二次元脸）检测为 0 点——面捕源必须是真人脸，符合预期。
- **结论**：管线通、性能过剩。缺的是真人脸视频源（用户露脸点云 / 授权素材 / 公开样例视频）。无源降级：参数驱动演示（滑杆+脚本时间线）替代，稿中未承诺面捕，不卡进度。blendshape→参数映射（eyeBlink/jawOpen→eyeOpen/mouthOpen）为半天内可完成的小活，待有源再做。
