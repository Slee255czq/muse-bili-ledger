// EP06 金色眼睛定位与眼 7 层切分模块
// 移植自 langcore-live2d-studio repo/scripts/process_rig.mjs 的 splitCommercialEye
// （AGPL-3.0-only，见 ../repo/LICENSE；本文件为其衍生作品，同以 AGPL-3.0 发布）
// 改动（手册 pipeline-manual.md §5 四处 + rx/ry 下限）：
//   1. 虹膜定位判据：蓝虹膜 (b-r>32 && b>100) -> 金虹膜 (r-b>55 && r-g>22 && r>140 && b<165)
//   2. 睫毛分类：blueChroma=b-r「暗且不蓝」-> warmChroma=r-b「暗且不金」；
//      双眼皮褶 isWarmThinCrease 加饱和上限 r-b<55 防虹膜上缘误判
//   3. 次高光判据：青蓝 (b>218&&g>178&&r>120) -> 暖白 (lum>215 && r-b<60)
//   4. 虹膜补画：蓝渐变 -> 金渐变 (150,95,45)->(220,150,80)；次高光混合目标色换暖色
//   5. rx/ry 最小值 14/15 -> 9/10（我们虹膜半径约 8-11px）
//   6. center 同时返回像素坐标 centerPx（schema 2 用），归一化 center 保留兼容
import { createEmpty } from '../repo/scripts/rigkit/index.mjs';

/** 金虹膜像素判据（改动 1） */
export function isGoldIris(r, g, b, a) {
  return a > 120 && r - b > 55 && r - g > 22 && r > 140 && b < 165;
}

/** 原版蓝虹膜判据（仅供对照验证，生产不用） */
export function isBlueIrisOrig(r, g, b, a) {
  return a > 120 && b - r > 32 && b > 100;
}

/**
 * 在搜索框内定位金虹膜：返回命中数、质心、bbox。
 * predicate 可注入（对照测试用）。
 */
export function locateIris(png, xMin, xMax, yMin, yMax, predicate = isGoldIris) {
  const W = png.width;
  let sumX = 0, sumY = 0, count = 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const hits = [];
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const i = (y * W + x) * 4;
      const [r, g, b, a] = [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]];
      if (predicate(r, g, b, a)) {
        sumX += x; sumY += y; count++;
        hits.push([x, y]);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  // 最大连通块过滤（手册 §5 抗杂点建议）：腮红等暖色杂点不进质心/bbox
  if (count > 0) {
    const hitSet = new Set(hits.map(([x, y]) => y * W + x));
    const seen = new Set();
    let best = [];
    for (const [hx, hy] of hits) {
      const key = hy * W + hx;
      if (seen.has(key)) continue;
      const comp = [];
      const stack = [[hx, hy]];
      seen.add(key);
      while (stack.length) {
        const [x, y] = stack.pop();
        comp.push([x, y]);
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          const nk = ny * W + nx;
          if (hitSet.has(nk) && !seen.has(nk)) { seen.add(nk); stack.push([nx, ny]); }
        }
      }
      if (comp.length > best.length) best = comp;
    }
    if (best.length < count) {
      let sx = 0, sy = 0;
      minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity;
      for (const [x, y] of best) {
        sx += x; sy += y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      return {
        count: best.length, rawCount: count,
        cx: sx / best.length, cy: sy / best.length,
        bbox: { minX, maxX, minY, maxY }, hits: best,
      };
    }
  }
  return {
    count, rawCount: count,
    cx: count > 0 ? sumX / count : (xMin + xMax) / 2,
    cy: count > 0 ? sumY / count : (yMin + yMax) / 2,
    bbox: count > 0 ? { minX, maxX, minY, maxY } : null,
    hits,
  };
}

/**
 * 眼 7 层切分（金眼版）。输入为五官组 sheet（全画布 RGBA，已抠图）。
 * 返回 sclera/iris/highlight_main/highlight_sub/lashes_upper/lashes_lower/crease
 * + center（归一化）+ centerPx（像素）+ 定位诊断 info。
 */
export function splitGoldEye(featuresPng, xMin, xMax, yMin, yMax) {
  const W = featuresPng.width, H = featuresPng.height;
  const loc = locateIris(featuresPng, xMin, xMax, yMin, yMax);
  const { cx, cy } = loc;
  const irisW = loc.bbox ? loc.bbox.maxX - loc.bbox.minX : 0;
  const irisH = loc.bbox ? loc.bbox.maxY - loc.bbox.minY : 0;
  const rx = Math.max(9, irisW * 0.52);   // 改动 5：下限 14 -> 9
  const ry = Math.max(10, irisH * 0.54);  // 改动 5：下限 15 -> 10

  const isLash = new Uint8Array(W * H);
  const isCrease = new Uint8Array(W * H);
  const isInterior = new Uint8Array(W * H);

  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const i = (y * W + x) * 4;
      const [r, g, b, a] = [featuresPng.data[i], featuresPng.data[i + 1], featuresPng.data[i + 2], featuresPng.data[i + 3]];
      if (a < 15) continue;

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const dIris = Math.hypot(dx, dy);
      const warmChroma = r - b; // 改动 2：原 blueChroma = b - r

      // 改动 2：褶判据加饱和上限 r-b<55，防金虹膜上缘误判为褶
      const isWarmThinCrease = y <= cy - ry * 0.90 && lum > 62 && lum < 210 && r >= b - 8 && r - b < 55;
      // 改动 2：「暗且不蓝」->「暗且不金」，阈值 42/28/25 -> 55/48/45（可调，待 features sheet 标定）
      const isDarkLash =
        (lum < 78 && warmChroma < 55) ||
        (y < cy - ry * 0.72 && lum < 165 && warmChroma < 48) ||
        (dIris > 1.05 && lum < 175 && warmChroma < 45) ||
        (y > cy + ry * 0.88 && lum < 170);

      if (isWarmThinCrease) isCrease[y * W + x] = 1;
      else if (isDarkLash) isLash[y * W + x] = 1;
      else isInterior[y * W + x] = 1;
    }
  }

  const scleraPng = createEmpty(W, H);
  const irisPng = createEmpty(W, H);
  const hlMainPng = createEmpty(W, H);
  const hlSubPng = createEmpty(W, H);
  const lashesUpperPng = createEmpty(W, H);
  const lashesLowerPng = createEmpty(W, H);
  const creasePng = createEmpty(W, H);

  const colTop = new Int32Array(W).fill(9999);
  const colBot = new Int32Array(W).fill(-1);
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      if (isInterior[y * W + x]) {
        if (y < colTop[x]) colTop[x] = y;
        if (y > colBot[x]) colBot[x] = y;
      }
    }
  }

  for (let x = xMin; x <= xMax; x++) {
    if (colBot[x] < colTop[x]) continue;
    const topY = Math.max(yMin, colTop[x] - 2);
    const botY = Math.min(yMax, colBot[x] + 1);
    const span = Math.max(1, botY - topY);
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / span;
      const shadow = Math.max(0, 1 - t / 0.40);
      const i = (y * W + x) * 4;
      scleraPng.data[i] = Math.round(252 - shadow * 32);
      scleraPng.data[i + 1] = Math.round(253 - shadow * 24);
      scleraPng.data[i + 2] = Math.round(255 - shadow * 9);
      scleraPng.data[i + 3] = y === topY ? 205 : y === botY ? 215 : 255;
    }
  }

  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const i = (y * W + x) * 4;
      const [r, g, b, a] = [featuresPng.data[i], featuresPng.data[i + 1], featuresPng.data[i + 2], featuresPng.data[i + 3]];
      if (a < 10) continue;

      if (isCrease[y * W + x]) {
        creasePng.data[i] = r; creasePng.data[i + 1] = g; creasePng.data[i + 2] = b; creasePng.data[i + 3] = a;
        continue;
      }
      if (isLash[y * W + x]) {
        if (y >= cy + ry * 0.65) {
          lashesLowerPng.data[i] = r; lashesLowerPng.data[i + 1] = g; lashesLowerPng.data[i + 2] = b; lashesLowerPng.data[i + 3] = a;
        } else {
          lashesUpperPng.data[i] = r; lashesUpperPng.data[i + 1] = g; lashesUpperPng.data[i + 2] = b; lashesUpperPng.data[i + 3] = a;
        }
        continue;
      }

      const dx = (x - cx) / (rx * 1.05);
      const dy = (y - cy) / (ry * 1.05);
      const d = Math.hypot(dx, dy);
      if (d > 1.04) continue;

      const edgeFade = d < 0.92 ? 1 : Math.max(0, (1.04 - d) / 0.12);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);

      const isMainHighlight = d < 0.86 && lum > 224 && sat < 55 && y < cy + ry * 0.45;
      // 改动 3：次高光青蓝判据 -> 暖白判据
      const isSubHighlight = d < 0.85 && y >= cy + ry * 0.22 && lum > 215 && r - b < 60;

      if (isMainHighlight) {
        hlMainPng.data[i] = r; hlMainPng.data[i + 1] = g; hlMainPng.data[i + 2] = b; hlMainPng.data[i + 3] = Math.round(a * edgeFade);
        const tY = Math.max(0, Math.min(1, (y - (cy - ry)) / (2 * ry)));
        // 改动 4：虹膜补画蓝渐变 -> 金渐变 (150,95,45)->(220,150,80)
        irisPng.data[i] = Math.round(150 + tY * 70);
        irisPng.data[i + 1] = Math.round(95 + tY * 55);
        irisPng.data[i + 2] = Math.round(45 + tY * 35);
        irisPng.data[i + 3] = Math.round(a * edgeFade);
      } else if (isSubHighlight) {
        hlSubPng.data[i] = r; hlSubPng.data[i + 1] = g; hlSubPng.data[i + 2] = b; hlSubPng.data[i + 3] = Math.round(a * 0.82 * edgeFade);
        // 改动 4：次高光混合目标色蓝 (45,125,235) -> 暖金 (220,150,80)
        irisPng.data[i] = Math.round(r * 0.65 + 220 * 0.35);
        irisPng.data[i + 1] = Math.round(g * 0.72 + 150 * 0.28);
        irisPng.data[i + 2] = Math.round(b * 0.90 + 80 * 0.10);
        irisPng.data[i + 3] = Math.round(a * edgeFade);
      } else {
        irisPng.data[i] = r; irisPng.data[i + 1] = g; irisPng.data[i + 2] = b; irisPng.data[i + 3] = Math.round(a * edgeFade);
      }
    }
  }

  return {
    scleraPng, irisPng, hlMainPng, hlSubPng, lashesUpperPng, lashesLowerPng, creasePng,
    center: [cx / W, cy / H],
    centerPx: [cx, cy],
    info: { hitCount: loc.count, irisBbox: loc.bbox, rx, ry },
  };
}
