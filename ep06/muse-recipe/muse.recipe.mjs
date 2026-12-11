// EP06 Muse 角色 Live2D recipe（骨架版，2026-12-11）
//
// 许可：本文件移植/改编自 langcore-live2d-studio
//   （repo/scripts/process_rig.mjs 切分函数、repo/scripts/rigkit/index.mjs 抠图与写包），
//   原项目 AGPL-3.0-only（见 ../repo/LICENSE）；本文件及衍生 recipe 同以 AGPL-3.0 发布，
//   进公开账本仓时须保留本声明与原项目出处。
//
// 状态：骨架完成，坐标为占位/母图初值，全部标注「待部件图到货标定」。
// 用法：node muse.recipe.mjs --check   # 只查 sheets 是否到齐
//       node muse.recipe.mjs           # 正式出包到 repo/public/characters/muse/
// 依据：../pipeline-manual.md §1-§6
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  assertSourcesExist, createAtomicPackWriter, createEmpty,
  extractLayerAlpha, loadRequiredPng, alphaBounds,
} from '../repo/scripts/rigkit/index.mjs';
import { splitGoldEye } from './gold-eye.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIVE2D_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.join(LIVE2D_DIR, 'repo');
const SRC_DIR = process.env.MUSE_SRC_DIR || path.join(LIVE2D_DIR, 'sheets');
const TARGET_DIR = path.join(REPO_ROOT, 'public', 'characters', 'muse');
const PACK_ID = 'muse';
const W = 864, H = 1152, MID_X = 432;

// 部件组图清单（手册 §1 命名；JPEG 须先转 PNG 放 sheets/）
const SHEETS = {
  master: 'master_front.png',
  backHair: 'sheet_back_hair.png',
  bangs: 'sheet_bangs.png',
  sideHair: 'sheet_side_hair.png',
  earsGlassesHairpin: 'sheet_ears_glasses_hairpin.png',
  faceClean: 'sheet_face_clean.png',
  ears: 'sheet_ears.png',               // 可选（人耳；缺失则跳过 ear_R/L）
  features: 'sheet_features_neutral.png',
  exprAlt: 'sheet_expr_alt.png',        // 闭眼 + 张嘴
  bodyInner: 'sheet_body_inner.png',    // 颈+躯干内搭+短裤+腿袜鞋一体
  jacket: 'sheet_jacket.png',
  arms: 'sheet_arms.png',
  propFolder: 'sheet_prop_folder.png',
  propLantern: 'sheet_prop_lantern.png',
  glasses: 'sheet_glasses.png',        // 14 眼镜单独 sheet（对位修正版，qc-fix-glasses.py）
};
const OPTIONAL_SHEETS = new Set(['ears']);

// ---- 坐标标定区（占位，待部件图到货标定）----
// 眼中心为 2026-12-11 母图 master-white 金眼定位实测质心（eye-test/），
// features sheet 到货后须按 sheet 实测重定（坐标漂移风险，手册 §7.3）。
const CALIB = {
  // 2026-12-11 标定：母图地标（eye-test/batch1 QC）+ sheets bbox 实测
  eyeRCenter: [397.8, 215.9],           // 修正版 features 金质心（batch1）
  eyeLCenter: [464.5, 215.7],
  eyeRBox: [365, 430, 200, 248],        // features bbox x374-487 y197-263，y0 避眉
  eyeLBox: [435, 500, 200, 248],
  browY: [194, 203],                    // 眉带 y197-201（母图实测）；features sheet 眉已被绿幕吃掉，
                                        // 此切分仅占位，定版眉/闭嘴由 ../qc-fix-brow-mouth.py 出包后覆盖
  mouthCenter: [432, 264],              // 闭嘴锚点（batch1 对位）
  mouthBox: [408, 456, 252, 278],
  openMouthBox: [412, 452, 250, 286],   // 张嘴锚 (432,267) 约 26x15
  closedEyeY: [212, 240],               // 避开 expr sheet 眉（y201-212）
  noseBox: [422, 442, 234, 254],        // 鼻锚 (432,243)
  headPivot: [432, 288],                // 下颌（face 宽 profile y270-290 收窄）
  neckPivot: [432, 330],                // 颈基/领口
  neckShadow: { cx: 432, cy: 335, rx: 30, ry: 14 },
  shoulderR: [340, 325], shoulderL: [524, 325], // jacket y300 x311-550
  backHairPivot: [432, 110],
  sideHairRootR: [365, 140], sideHairRootL: [499, 140],
  bangsPivot: [432, 120],
  catEarRootR: [372, 118], catEarRootL: [492, 118], // 耳基（egh bbox x331-528 y38-145）
  earRootR: [368, 225], earRootL: [496, 225],
  jacketPivot: [432, 420],
  lanternGrip: [222, 674],              // 13 灯笼 bbox x177-265 y666-808，提环顶
  folderGrip: [610, 640],               // 文件夹 x488-669 y489-697，右手 x590-629
  glassesPivot: [432, 114],             // 14 眼镜对位中心（叠母图验证）
  hairpinPivot: [365, 137],             // 发夹蓝区 x351-379 y129-144
  catEarMaxY: 150,
  glassesBox: [345, 519, 75, 175],      // 旧路（egh 切眼镜）保留作回退
  hairpinBox: [345, 385, 125, 150],
};
// 眼切分退路开关（手册 §5）：true=眼整组一层+闭眼切换（层数减少但能动）
const EYE_FALLBACK_WHOLE = false;

// ---- 移植的切分工具（process_rig.mjs，AGPL-3.0，参数化坐标）----
function copyRegion(src, filterFn) {
  const out = createEmpty(src.width, src.height);
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const idx = (y * src.width + x) * 4;
      const [r, g, b, a] = [src.data[idx], src.data[idx + 1], src.data[idx + 2], src.data[idx + 3]];
      if (a === 0) continue;
      const res = filterFn(x, y, r, g, b, a);
      if (res) {
        const px = Array.isArray(res) ? res : [r, g, b, a];
        out.data[idx] = px[0]; out.data[idx + 1] = px[1];
        out.data[idx + 2] = px[2]; out.data[idx + 3] = px[3];
      }
    }
  }
  return out;
}
// 对称对半切：R=画面左半，L=画面右半（角色自身左右，手册 §3.1）
const halfR = (src, extra = () => true) => copyRegion(src, (x, y, r, g, b, a) => x < MID_X && extra(x, y, r, g, b, a));
const halfL = (src, extra = () => true) => copyRegion(src, (x, y, r, g, b, a) => x >= MID_X && extra(x, y, r, g, b, a));
const inBox = ([x0, x1, y0, y1]) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

function extractNose(faceClean, [x0, x1, y0, y1]) {
  // 原版肤色采样点/坐标硬编码，改为框内边缘采样（待标定后微调）
  const nose = createEmpty(W, H);
  let sr = 0, sg = 0, sb = 0, sc = 0;
  for (let y = y0; y <= y1; y++) {
    for (const x of [x0, x0 + 1, x1 - 1, x1]) {
      const i = (y * W + x) * 4;
      if (faceClean.data[i + 3] < 120) continue;
      sr += faceClean.data[i]; sg += faceClean.data[i + 1]; sb += faceClean.data[i + 2]; sc++;
    }
  }
  if (sc === 0) return nose;
  const [skinR, skinG, skinB] = [sr / sc, sg / sc, sb / sc];
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = (y * W + x) * 4;
      const [r, g, b] = [faceClean.data[i], faceClean.data[i + 1], faceClean.data[i + 2]];
      const diff = Math.abs(r - skinR) + Math.abs(g - skinG) + Math.abs(b - skinB);
      if (diff > 14) {
        nose.data[i] = r; nose.data[i + 1] = g; nose.data[i + 2] = b;
        nose.data[i + 3] = Math.min(255, Math.round((diff - 10) * 5.2));
      }
    }
  }
  return nose;
}

function buildNeckShadow(bodyInner, { cx, cy, rx, ry }) {
  const neckShadow = createEmpty(W, H);
  for (let y = cy - ry - 4; y <= cy + ry + 6; y++) {
    for (let x = cx - rx - 4; x <= cx + rx + 4; x++) {
      const bi = (y * W + x) * 4;
      if (bodyInner.data[bi + 3] < 120 || bodyInner.data[bi] < 150) continue;
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d < 1.0) {
        const falloff = Math.pow(1 - d, 1.55);
        neckShadow.data[bi] = 115; neckShadow.data[bi + 1] = 82; neckShadow.data[bi + 2] = 118;
        neckShadow.data[bi + 3] = Math.round(falloff * 118);
      }
    }
  }
  return neckShadow;
}

function splitOpenMouth(exprAlt, [x0, x1, y0, y1]) {
  // 原版坐标/阈值 y 偏移硬编码，改为相对框高比例（待标定）
  const cavity = createEmpty(W, H), teeth = createEmpty(W, H);
  const tongue = createEmpty(W, H), lipOpen = createEmpty(W, H);
  const hgt = y1 - y0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = (y * W + x) * 4;
      const [r, g, b, a] = [exprAlt.data[i], exprAlt.data[i + 1], exprAlt.data[i + 2], exprAlt.data[i + 3]];
      if (a < 18) continue;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const tY = (y - y0) / hgt;
      const isOutline = lum < 112 || (tY <= 0.18 && lum < 145);
      const isTeeth = lum > 205 && r - b < 36 && tY <= 0.38;
      const isTongue = !isOutline && !isTeeth && r > 172 && g > 92 && tY >= 0.30;
      if (isOutline) {
        lipOpen.data[i] = r; lipOpen.data[i + 1] = g; lipOpen.data[i + 2] = b; lipOpen.data[i + 3] = a;
        cavity.data[i] = 135; cavity.data[i + 1] = 52; cavity.data[i + 2] = 66; cavity.data[i + 3] = Math.round(a * 0.9);
      } else {
        cavity.data[i] = 148; cavity.data[i + 1] = 56; cavity.data[i + 2] = 72; cavity.data[i + 3] = a;
        if (isTeeth) {
          teeth.data[i] = Math.min(255, r + 6); teeth.data[i + 1] = Math.min(255, g + 6);
          teeth.data[i + 2] = Math.min(255, b + 8); teeth.data[i + 3] = a;
        } else if (isTongue) {
          tongue.data[i] = r; tongue.data[i + 1] = g; tongue.data[i + 2] = b; tongue.data[i + 3] = a;
        } else {
          cavity.data[i] = r; cavity.data[i + 1] = g; cavity.data[i + 2] = b; cavity.data[i + 3] = a;
        }
      }
    }
  }
  return { cavity, teeth, tongue, lipOpen };
}

// ---- 主流程 ----
function checkSheets() {
  const missing = [], present = [];
  for (const [key, file] of Object.entries(SHEETS)) {
    (fs.existsSync(path.join(SRC_DIR, file)) ? present : missing)
      .push(`${file}${OPTIONAL_SHEETS.has(key) ? ' (可选)' : ''}`);
  }
  console.log(`sheets 目录: ${SRC_DIR}`);
  console.log(`已到齐 ${present.length}/${Object.keys(SHEETS).length}: ${present.join(', ') || '无'}`);
  console.log(`未到齐: ${missing.join(', ') || '无'}`);
  return missing.filter(m => !m.includes('(可选)')).length === 0;
}

function loadSheet(key) {
  const src = loadRequiredPng(SRC_DIR, SHEETS[key], W, H);
  const cut = extractLayerAlpha(src, { label: SHEETS[key] });
  console.log(`${SHEETS[key]}: 抠图完成 bounds=${JSON.stringify(alphaBounds(cut))}`);
  return cut;
}

function main() {
  if (process.argv.includes('--check')) {
    process.exit(checkSheets() ? 0 : 2);
  }
  const required = Object.entries(SHEETS)
    .filter(([k]) => !OPTIONAL_SHEETS.has(k)).map(([, f]) => f);
  assertSourcesExist(SRC_DIR, required); // 缺图抛错且不破坏已有包

  const s = {};
  for (const key of Object.keys(SHEETS)) {
    if (OPTIONAL_SHEETS.has(key) && !fs.existsSync(path.join(SRC_DIR, SHEETS[key]))) continue;
    s[key] = loadSheet(key);
  }

  const writer = createAtomicPackWriter(TARGET_DIR, PACK_ID, W, H);
  const reg = (id, name, nameZh, group, png, pivotPx, meshCols, meshRows, extra = {}) =>
    writer.registerPart({ id, name, nameZh, group, png, pivotPx, meshCols, meshRows, ...extra });

  try {
    // 注册顺序 = zIndex 从后到前（手册 §4 层表，约 40 层）
    reg('back_hair', 'Back Hair', '后发', 'hair', s.backHair, CALIB.backHairPivot, 16, 14);
    reg('arm_R', 'Arm R', '右臂', 'body', halfR(s.arms), CALIB.shoulderR, 10, 14);
    reg('arm_L', 'Arm L', '左臂', 'body', halfL(s.arms), CALIB.shoulderL, 10, 14);
    reg('body_inner', 'Body Inner', '内搭与下装', 'body', s.bodyInner, CALIB.neckPivot, 16, 36);
    reg('neck_shadow', 'Neck Shadow', '颈影', 'body',
      buildNeckShadow(s.bodyInner, CALIB.neckShadow),
      [CALIB.neckShadow.cx, CALIB.neckShadow.cy], 6, 4, { clipBy: 'body_inner' });
    reg('jacket_torso', 'Jacket', '毛衣外套', 'body', s.jacket, CALIB.jacketPivot, 14, 12);
    reg('hand_lantern_R', 'Lantern', '灯笼', 'accessory', s.propLantern, CALIB.lanternGrip, 6, 10);
    reg('hand_folder_L', 'Folders', '文件夹', 'accessory', s.propFolder, CALIB.folderGrip, 8, 10);

    // 雪豹耳/眼镜/发夹同组 sheet 再切（分区坐标待标定）
    const egh = s.earsGlassesHairpin;
    // 耳层排除旧眼镜金框残影（金色像素）与发夹区，避免随耳物理飘移的碎框
    const notGold = (r, g, b) => !(r - b > 40 && r > 120);
    const earFilter = (x, y, r, g, b) => y <= CALIB.catEarMaxY && notGold(r, g, b)
      && !inBox(CALIB.hairpinBox)(x, y);
    reg('cat_ear_R', 'Snow Leopard Ear R', '雪豹耳右', 'accessory',
      halfR(egh, earFilter), CALIB.catEarRootR, 6, 6);
    reg('cat_ear_L', 'Snow Leopard Ear L', '雪豹耳左', 'accessory',
      halfL(egh, earFilter), CALIB.catEarRootL, 6, 6);
    if (s.ears) {
      reg('ear_R', 'Ear R', '右耳', 'head', halfR(s.ears), CALIB.earRootR, 4, 4);
      reg('ear_L', 'Ear L', '左耳', 'head', halfL(s.ears), CALIB.earRootL, 4, 4);
    }
    reg('face_base', 'Face', '脸', 'head', s.faceClean, CALIB.headPivot, 14, 14);
    reg('nose', 'Nose', '鼻子', 'face', extractNose(s.faceClean, CALIB.noseBox),
      [MID_X, (CALIB.noseBox[2] + CALIB.noseBox[3]) / 2], 2, 2);

    // 眼 7 层 ×2（金眼版 splitGoldEye；退路开关见 EYE_FALLBACK_WHOLE）
    const eyeCenters = {};
    for (const side of ['R', 'L']) {
      const box = side === 'R' ? CALIB.eyeRBox : CALIB.eyeLBox;
      if (EYE_FALLBACK_WHOLE) {
        const whole = copyRegion(s.features, inBox(box));
        eyeCenters[side] = side === 'R' ? CALIB.eyeRCenter : CALIB.eyeLCenter;
        reg(`eye_${side}_iris`, `Eye ${side}`, `眼${side}`, 'face', whole, eyeCenters[side], 8, 4);
        continue;
      }
      const eye = splitGoldEye(s.features, ...box);
      eyeCenters[side] = eye.centerPx;
      console.log(`eye_${side}: 金虹膜命中 ${eye.info.hitCount}px 中心 (${eye.centerPx.map(v => v.toFixed(1))}) rx=${eye.info.rx.toFixed(1)} ry=${eye.info.ry.toFixed(1)}`);
      const c = eye.centerPx;
      reg(`eye_${side}_sclera`, `Sclera ${side}`, `眼白${side}`, 'face', eye.scleraPng, c, 8, 4);
      reg(`eye_${side}_iris`, `Iris ${side}`, `虹膜${side}`, 'face', eye.irisPng, c, 6, 6, { clipBy: `eye_${side}_sclera` });
      reg(`eye_${side}_highlight_sub`, `Highlight Sub ${side}`, `次高光${side}`, 'face', eye.hlSubPng, c, 4, 4, { clipBy: `eye_${side}_sclera` });
      reg(`eye_${side}_highlight_main`, `Highlight Main ${side}`, `主高光${side}`, 'face', eye.hlMainPng, c, 4, 4, { clipBy: `eye_${side}_sclera` });
      reg(`eye_${side}_lashes_lower`, `Lower Lashes ${side}`, `下睫毛${side}`, 'face', eye.lashesLowerPng, c, 6, 2);
      reg(`eye_${side}_lashes_upper`, `Upper Lashes ${side}`, `上睫毛${side}`, 'face', eye.lashesUpperPng, c, 8, 4);
      reg(`eye_${side}_crease`, `Crease ${side}`, `双眼皮褶${side}`, 'face', eye.creasePng, c, 6, 2);
    }
    // 闭眼层（表情组 y 区间对半切）
    const closedY = (x, y) => y >= CALIB.closedEyeY[0] && y <= CALIB.closedEyeY[1];
    reg('eye_R_closed', 'Closed Eye R', '闭眼右', 'face', halfR(s.exprAlt, closedY), eyeCenters.R, 8, 4);
    reg('eye_L_closed', 'Closed Eye L', '闭眼左', 'face', halfL(s.exprAlt, closedY), eyeCenters.L, 8, 4);

    // 嘴：张嘴 4 层 + 闭嘴
    const om = splitOpenMouth(s.exprAlt, CALIB.openMouthBox);
    reg('mouth_cavity', 'Mouth Cavity', '口腔', 'face', om.cavity, CALIB.mouthCenter, 8, 6);
    reg('mouth_tongue', 'Tongue', '舌头', 'face', om.tongue, CALIB.mouthCenter, 6, 4, { clipBy: 'mouth_cavity' });
    reg('mouth_teeth', 'Teeth', '牙齿', 'face', om.teeth, CALIB.mouthCenter, 6, 4, { clipBy: 'mouth_cavity' });
    reg('mouth_lip_open', 'Open Lip', '张嘴唇线', 'face', om.lipOpen, CALIB.mouthCenter, 8, 6);
    reg('mouth_closed', 'Closed Mouth', '闭嘴', 'face',
      copyRegion(s.features, inBox(CALIB.mouthBox)), CALIB.mouthCenter, 8, 4);

    // 眉（y 区间对半切 + 排除深色睫毛/虹膜像素，防切到眼顶——2026-12-11 修复）
    const browY = (x, y, r, g, b) => y >= CALIB.browY[0] && y <= CALIB.browY[1]
      && (r + g + b) / 3 >= 150;
    reg('brow_R', 'Brow R', '右眉', 'face', halfR(s.features, browY),
      [eyeCenters.R[0], (CALIB.browY[0] + CALIB.browY[1]) / 2], 8, 2);
    reg('brow_L', 'Brow L', '左眉', 'face', halfL(s.features, browY),
      [eyeCenters.L[0], (CALIB.browY[0] + CALIB.browY[1]) / 2], 8, 2);

    reg('hair_side_R', 'Side Hair R', '侧发右', 'hair', halfR(s.sideHair), CALIB.sideHairRootR, 10, 14);
    reg('hair_side_L', 'Side Hair L', '侧发左', 'hair', halfL(s.sideHair), CALIB.sideHairRootL, 10, 14);
    reg('hair_bangs', 'Bangs', '刘海', 'hair', s.bangs, CALIB.bangsPivot, 14, 12);
    // 眼镜额头戴法：z 序在刘海之后（手册 §4 说明）
    reg('face_glasses', 'Glasses', '金色圆眼镜', 'face',
      s.glasses, CALIB.glassesPivot, 8, 4);
    // 发夹只留蓝色像素（框内含耳毛，整框切会带毛块）
    reg('bow_head_R', 'Infinity Hairpin', '无限发夹', 'accessory',
      copyRegion(egh, (x, y, r, g, b) => inBox(CALIB.hairpinBox)(x, y) && b - r > 25),
      CALIB.hairpinPivot, 4, 4);

    // avatar：母图裁头肩（裁切框待标定）
    writer.writeAvatar(copyRegion(s.master, inBox([252, 612, 20, 380])));

    const rig = writer.commit({
      modelName: 'muse-ep06',
      version: '0.2.0-calibrated',
      headPivot: CALIB.headPivot,
      neckPivot: CALIB.neckPivot,
      eyeRCenter: eyeCenters.R,
      eyeLCenter: eyeCenters.L,
      mouthCenter: CALIB.mouthCenter,
      bust: false, // 外套宽松，关 bust 变形（手册 §4）
    }, path.join(LIVE2D_DIR, 'muse-sanity.png'));
    console.log(`出包完成: ${TARGET_DIR}，${rig.parts.length} 层，sanity 图 muse-sanity.png`);
  } catch (e) {
    writer.abort();
    throw e;
  }
}

main();
