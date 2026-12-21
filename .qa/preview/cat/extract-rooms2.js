// Room photos v2 (2026-12-18) from the original mockup 54:1935 (Category design 03, 1419 px raw ≈ 3.015 px / app px).
// Finding (raw vs render comparison): in the original wheel every card is a WINDOW onto a photo at one constant scale —
// the label is 14 px in every card (13.6 px ink on the 40 px card and on the 141 px card) — not a foreshortened plane.
// v1 resampled every band to a fixed 720 × 424 (1.70) and flattened each trapezoid row to full width, so the photos
// (and their baked labels) were stretched before any CSS ran. v2:
//   · native scale, no resampling: the card's bounding box is cut 1 : 1 (3.015 raw px per app px)
//   · pixels outside the card's rounded trapezoid are filled by clamping to the nearest inside pixel of that row
//   · the dimming is undone by the label brightness (label = #fff in the design)
//   · the baked label is removed (diffusion inpaint of the dilated text pixels) — it is drawn as live text instead
// args: <repo root>
const ROOT = process.argv[2];
const sharp = require(ROOT + "/node_modules/sharp");
const OUT = ROOT + "/public/preview/category";
const k = 1419 / 1307; // display → raw (the row numbers below were read on a 1307 px view)
const S = 3.015; // raw px per app px
// [key, top, bottom (display rows), label value, label ink width (app px, Noto Sans KR 600 14px)]
// top / bottom card width (app px) at the card's distance in 54:1935 (거실 centred): R_FAR / R_NEAR of CategoryApp
const GEO = { gaming: [166, 176], kitchen: [193, 207], kids: [214, 237], living: [240, 240], balcony: [237, 214], bath: [207, 193], dining: [176, 166] };
const ROOMS = [
  ["gaming", 543, 654, 163, 51.6], ["kitchen", 687, 855, 211, 25.9], ["kids", 887, 1167, 255, 74.7], ["living", 1199, 1590, 255, 24.9],
  ["balcony", 1622, 1901, 255, 95.7], ["bath", 1934, 2102, 217, 37.8], ["dining", 2135, 2247, 160, 51.6],
];

(async () => {
  const { data: src, info } = await sharp(__dirname + "/c03a.png").removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const lum = (x, y) => { const i = (y * W + x) * 3; return src[i] + src[i + 1] + src[i + 2]; };
  const meta = {};
  for (const [key, t, b, label, inkW] of ROOMS) {
    const T = Math.round(t * k) + 2, B = Math.round(b * k) - 2, H = B - T + 1;
    const rows = [];
    for (let Y = T; Y <= B; Y++) {
      let L = -1, R = -1;
      for (let x = 140; x < W - 140; x++) if (lum(x, Y) > 3 * 28) { if (L < 0) L = x; R = x; }
      rows.push([L, R]);
    }
    // straight edges: robust least squares over the inner rows (as v1)
    const fit = (side) => {
      let pts = rows.map((e, j) => [j, e[side]]).slice(Math.floor(H * 0.15), Math.ceil(H * 0.85)).filter((p) => p[1] >= 0);
      let a = 0, bb = 0;
      for (let it = 0; it < 4; it++) {
        const n = pts.length, sx = pts.reduce((v, p) => v + p[0], 0), sy = pts.reduce((v, p) => v + p[1], 0);
        const sxx = pts.reduce((v, p) => v + p[0] * p[0], 0), sxy = pts.reduce((v, p) => v + p[0] * p[1], 0);
        bb = (n * sxy - sx * sy) / (n * sxx - sx * sx); a = (sy - bb * sx) / n;
        const keep = pts.filter((p) => Math.abs(p[1] - (a + bb * p[0])) < (it < 2 ? 8 : 3));
        if (keep.length > 10) pts = keep;
      }
      return (j) => a + bb * j;
    };
    // the cards are symmetric about the screen centre; a dark photo edge (어린이 IKEA's navy wall) pulls one fitted side
    // inwards, so each row takes the wider half on both sides
    // → use the measured card geometry instead (CategoryApp R_NEAR / R_FAR: top and bottom widths per distance)
    void fit;
    const CX = (W - 1) / 2;
    const [wt, wb] = GEO[key];
    const half = (j) => ((wt + (wb - wt) * (j / (H - 1))) * S) / 2;
    const fL = (j) => CX - half(j), fR = (j) => CX + half(j);
    const x0 = Math.floor(Math.min(fL(0), fL(H - 1))), x1 = Math.ceil(Math.max(fR(0), fR(H - 1)));
    const Wc = x1 - x0 + 1;
    const r = 14 * S; // corner radius of the card
    const gain = 255 / label;
    const out = new Float32Array(Wc * H * 3);
    for (let j = 0; j < H; j++) {
      // inside limits of this row: straight edge inset 2 px, plus the rounded corner near the top / bottom
      const dy = Math.min(j, H - 1 - j);
      const corner = dy < r ? r - Math.sqrt(r * r - (r - dy) * (r - dy)) : 0;
      const lo = Math.ceil(fL(j) + 2 + corner), hi = Math.floor(fR(j) - 2 - corner);
      for (let i = 0; i < Wc; i++) {
        // outside the card: mirror back inside (clamping smeared the last column into streaks)
        let x = x0 + i;
        if (x < lo) x = Math.min(hi, lo + (lo - x));
        if (x > hi) x = Math.max(lo, hi - (x - hi));
        const s = ((T + j) * W + x) * 3, o = (j * Wc + i) * 3;
        for (let c = 0; c < 3; c++) out[o + c] = Math.min(255, src[s + c] * gain);
      }
    }
    // label: the 14 px band with the most near-white, low-saturation pixels inside the label box (card centre)
    const cx = Math.round(CX - x0), bw = Math.round((inkW + 24) * S), bx0 = cx - (bw >> 1);
    const white = (i, j) => { const o = (j * Wc + i) * 3; const mn = Math.min(out[o], out[o + 1], out[o + 2]); const mx = Math.max(out[o], out[o + 1], out[o + 2]); return mn > 205 && mx - mn < 40; };
    const band = Math.round(15 * S);
    let best = 0, bestY = Math.round(H / 2 - band / 2);
    for (let y = Math.max(0, Math.round(H / 2 - band / 2 - 6 * S)); y + band < Math.min(H, Math.round(H / 2 + band / 2 + 6 * S)); y++) {
      let n = 0;
      for (let j = y; j < y + band; j++) for (let i = bx0; i < bx0 + bw; i++) if (white(i, j)) n++;
      if (n > best) { best = n; bestY = y; }
    }
    const mask = new Uint8Array(Wc * H);
    for (let j = bestY; j < bestY + band; j++) for (let i = bx0; i < bx0 + bw; i++) if (white(i, j)) mask[j * Wc + i] = 1;
    // ink rows → label centre (for the live text) and dilation (antialiased edges)
    let iy0 = H, iy1 = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < Wc; i++) if (mask[j * Wc + i]) { iy0 = Math.min(iy0, j); iy1 = Math.max(iy1, j); }
    const D = 5;
    const dil = new Uint8Array(Wc * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < Wc; i++) if (mask[j * Wc + i])
      for (let v = -D; v <= D; v++) for (let u = -D; u <= D; u++) { const jj = j + v, ii = i + u; if (jj >= 0 && jj < H && ii >= 0 && ii < Wc && u * u + v * v <= D * D) dil[jj * Wc + ii] = 1; }
    // diffusion inpaint (Jacobi) of the masked pixels from their surroundings
    const idx = [];
    for (let p = 0; p < Wc * H; p++) if (dil[p]) idx.push(p);
    for (let it = 0; it < 900; it++)
      for (const p of idx) {
        const i = p % Wc, j = (p / Wc) | 0;
        const nb = [i > 0 ? p - 1 : p, i < Wc - 1 ? p + 1 : p, j > 0 ? p - Wc : p, j < H - 1 ? p + Wc : p];
        for (let c = 0; c < 3; c++) out[p * 3 + c] = (out[nb[0] * 3 + c] + out[nb[1] * 3 + c] + out[nb[2] * 3 + c] + out[nb[3] * 3 + c]) / 4;
      }
    const buf = Buffer.alloc(Wc * H * 3);
    for (let p = 0; p < buf.length; p++) buf[p] = Math.round(out[p]);
    await sharp(buf, { raw: { width: Wc, height: H, channels: 3 } }).jpeg({ quality: 90 }).toFile(`${OUT}/room-${key}.jpg`);
    meta[key] = { w: +(Wc / S).toFixed(1), h: +(H / S).toFixed(1), labelDy: +(((iy0 + iy1) / 2 - H / 2) / S).toFixed(1), masked: idx.length };
    console.log(key, JSON.stringify(meta[key]));
  }
  require("fs").writeFileSync(__dirname + "/rooms2-meta.json", JSON.stringify(meta, null, 1));
})();
