// Category assets from the original Figma mockups (section 7 Category, 54:1929/54:1931/54:1935 + annotation 60:180).
// The originals exist only as flattened phone mockups, so icons / thumbnails / room photos are cut out of them.
const ROOT = process.argv[2];
const sharp = require(ROOT + "/node_modules/sharp");
const OUT = ROOT + "/public/preview/category";
require("fs").mkdirSync(OUT, { recursive: true });
const k = 1419 / 1307; // display → raw (Read tool view of the 1419 px raws)

async function load(f) {
  const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, W: info.width, H: info.height };
}
const lumAt = (img, x, y) => { const i = (y * img.W + x) * 3; return img.data[i] + img.data[i + 1] + img.data[i + 2]; };

(async () => {
  /* 1. product wheel icons: pill (stadium) detected on its centre row; icon box = pill left + 6 … +168 disp;
        un-dim by the pill fill (a = fill / 255; the pill is white content at opacity a over the black screen);
        outside the stadium → white (the icon is drawn with mix-blend multiply on the live pill) */
  const raw1 = await load("raw1.png");
  const pills = [
    ["plant", 2022], ["light", 718], ["smart", 863], ["storage", 1008], ["desk", 1153],
    ["bed", 1298], ["outdoor", 1443], ["sofa", 1588], ["rug", 1732], ["deco", 1877],
  ];
  for (const [key, cyD] of pills) {
    const cy = Math.round(cyD * k);
    let L = -1, R = -1;
    for (let x = 150; x < raw1.W - 150; x++) if (lumAt(raw1, x, cy) > 3 * 30) { if (L < 0) L = x; R = x; }
    // pill height: scan up/down at the pill middle
    const mx = R - 60; // right part: no text / icon
    let T = cy, B = cy;
    while (lumAt(raw1, mx, T - 1) > 3 * 30) T--;
    while (lumAt(raw1, mx, B + 1) > 3 * 30) B++;
    const fill = raw1.data[(cy * raw1.W + (R - 40)) * 3]; // pill fill on the right part (no icon there)
    const a = fill / 255;
    const r = (B - T + 1) / 2;
    const x0 = L + 8, x1 = L + Math.round(176 * k), y0 = T, y1 = B + 1;
    const w = x1 - x0, h = y1 - y0;
    const out = Buffer.alloc(w * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x0 + x, Y = y0 + y;
      const cxl = L + r; // left cap centre
      const inside = X >= cxl || Math.hypot(X - cxl, Y - (T + r)) <= r - 2;
      for (let c = 0; c < 3; c++) {
        const v = raw1.data[(Y * raw1.W + X) * 3 + c];
        out[(y * w + x) * 3 + c] = inside ? Math.min(255, Math.round(v / a)) : 255;
      }
    }
    await sharp(out, { raw: { width: w, height: h, channels: 3 } }).png().toFile(`${OUT}/icon-${key}.png`);
    console.log("icon", key, { L, R, T, B, fill, w, h });
  }

  /* 2. subcategory thumbnails (침대/매트리스) from the annotation image 60:180 (1560×1548, card ≈ 4 px per app px):
        uniform cells so the original relative scale / position of each product is kept */
  const cols = [288, 616, 945, 1271]; // image band centres
  const rows = [373, 760, 1141];
  const subs = ["bed", "mattress", "bedding", "nightstand", "bedstorage", "headboard", "base", "slats", "legs", "bedset", "headcover", "bedroomset"];
  let i = 0;
  for (const cy of rows) for (const cx of cols) {
    await sharp("sub1.png").extract({ left: cx - 132, top: cy - 124, width: 264, height: 248 }).flatten({ background: "#ffffff" }).png().toFile(`${OUT}/sub-${subs[i++]}.png`);
  }

  /* 3. room photos (공간별 쇼핑, 54:1935): each card is a rounded trapezoid; every row is resampled to the full width
        (flattens the perspective), rounded corners trimmed, then the card's dimming is undone (label white = 255) */
  const c03 = await load("c03a.png");
  const rooms = [
    ["gaming", 543, 654, 163], ["kitchen", 687, 855, 211], ["kids", 887, 1167, 255], ["living", 1199, 1590, 255],
    ["balcony", 1622, 1901, 255], ["bath", 1934, 2102, 217], ["dining", 2135, 2247, 160],
  ];
  const OW = 720, OH = 424; // 240 × 141 app px at 3x (the centred card)
  for (const [key, t, b, label] of rooms) {
    const T = Math.round(t * k) + 3, B = Math.round(b * k) - 3;
    const rowsE = [];
    for (let Y = T; Y <= B; Y++) {
      let L = -1, R = -1;
      for (let x = 140; x < c03.W - 140; x++) if (lumAt(c03, x, Y) > 3 * 28) { if (L < 0) L = x; R = x; }
      rowsE.push([L, R]);
    }
    // straight trapezoid edges: robust least-squares line per side over the inner rows (dark photo pixels and the
    // rounded corners make single rows unreliable)
    const fit = (side) => {
      let pts = rowsE.map((e, j) => [j, e[side]]).slice(Math.floor(rowsE.length * 0.15), Math.ceil(rowsE.length * 0.85)).filter((p) => p[1] >= 0);
      let a = 0, b = 0;
      for (let it = 0; it < 4; it++) {
        const n = pts.length, sx = pts.reduce((v, p) => v + p[0], 0), sy = pts.reduce((v, p) => v + p[1], 0);
        const sxx = pts.reduce((v, p) => v + p[0] * p[0], 0), sxy = pts.reduce((v, p) => v + p[0] * p[1], 0);
        b = (n * sxy - sx * sy) / (n * sxx - sx * sx); a = (sy - b * sx) / n;
        const keep = pts.filter((p) => Math.abs(p[1] - (a + b * p[0])) < (it < 2 ? 8 : 3));
        if (keep.length > 10) pts = keep;
      }
      return (j) => a + b * j;
    };
    const fL = fit(0), fR = fit(1);
    rowsE.forEach((e, j) => { e[0] = fL(j); e[1] = fR(j); });
    // use the inner 86% of rows (rounded corners shorten the extreme rows) and inset 2 % horizontally
    const n = rowsE.length, r0 = Math.floor(n * 0.07), r1 = Math.ceil(n * 0.93);
    const gain = 255 / label;
    const out = Buffer.alloc(OW * OH * 3);
    const samp = (x, y, c) => {
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const g = (xx, yy) => c03.data[(yy * c03.W + xx) * 3 + c];
      return g(x0, y0) * (1 - fx) * (1 - fy) + g(x0 + 1, y0) * fx * (1 - fy) + g(x0, y0 + 1) * (1 - fx) * fy + g(x0 + 1, y0 + 1) * fx * fy;
    };
    for (let oy = 0; oy < OH; oy++) {
      const ry = r0 + (oy / (OH - 1)) * (r1 - 1 - r0);
      const ra = rowsE[Math.floor(ry)], rb = rowsE[Math.min(n - 1, Math.floor(ry) + 1)], f = ry - Math.floor(ry);
      let L = ra[0] * (1 - f) + rb[0] * f, R = ra[1] * (1 - f) + rb[1] * f;
      const ins = (R - L) * 0.02; L += ins; R -= ins;
      for (let ox = 0; ox < OW; ox++) {
        const sx = L + (ox / (OW - 1)) * (R - L - 1);
        for (let c = 0; c < 3; c++) out[(oy * OW + ox) * 3 + c] = Math.min(255, Math.round(samp(sx, T + ry, c) * gain));
      }
    }
    await sharp(out, { raw: { width: OW, height: OH, channels: 3 } }).jpeg({ quality: 86 }).toFile(`${OUT}/room-${key}.jpg`);
    console.log("room", key, n, "rows");
  }
})();
