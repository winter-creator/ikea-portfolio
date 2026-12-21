// OFF asset from the ON photo: only the shade's inner (lit) ellipse is re-shaded as an unlit matte-white interior.
// Usage: node make-off.js <on.png> <off.png> <mask.png>
const sharp = require(process.cwd() + "/node_modules/sharp");
const [, , src, dst, maskOut] = process.argv;
(async () => {
  const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;
  const out = Buffer.from(data);
  const mask = Buffer.alloc(W * H);
  // inner ellipse measured on the ON image (4× zoom): x 15–394, y 215.5–248
  const cx = 204.5, cy = 232, a = 190, b = 16.5;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const e = ((x - cx) / (a + 3)) ** 2 + ((y - cy) / (b + 3)) ** 2;
      const eo = ((x - cx) / (a + 6)) ** 2 + ((y - cy) / (b + 5)) ** 2; // outer gate: the lit surface reaches the lip unevenly
      if (eo > 1) continue;
      const i = (y * W + x) * C;
      const r = data[i], g = data[i + 1], bl = data[i + 2];
      const warm = r - bl; // lit interior 25–40, exterior shade 5–13, white ground ~0
      // upper half (behind the far lip): the whole lit surface, warm or not (the hot spot is near-white);
      // lower half (the near edge against the white ground): follow the ON photo's own antialiased falloff
      const lum = 0.299 * r + 0.587 * g + 0.114 * bl;
      // lit = warm AND bright; the lip line is just as warm but darker (lum 190–205), so it is kept
      const edge = Math.min(1, Math.max(0, (warm - 14) / 12)) * Math.min(1, Math.max(0, (lum - 215) / 15));
      const al = y <= cy ? Math.max(e <= 0.8 ? 1 : 0, edge) : Math.max(e <= 0.8 ? Math.min(1, Math.max(0, (warm - 1) / 8)) : 0, edge);
      if (!al) continue;
      // unlit interior seen from below: deeper toward the far wall (top of the ellipse), lighter toward the near lip
      const t = Math.min(1, Math.max(0, (y - (cy - b)) / (2 * b))); // 0 far … 1 near
      const side = Math.abs(x - cx) / a; // the curved wall catches a little more room light at the sides
      const base = 192 + 22 * t + 10 * side * side;
      const v = base; // smooth: the 1-level steps of a 32-level gradient are below visibility
      const off = [v + 1, v, v - 3]; // same faint warm-grey cast as the matte exterior (r−b ≈ 4)
      for (let k = 0; k < 3; k++) out[i + k] = Math.round(data[i + k] * (1 - al) + Math.min(255, Math.max(0, off[k])) * al);
      mask[y * W + x] = Math.round(al * 255);
    }
  await sharp(out, { raw: { width: W, height: H, channels: C } }).png({ compressionLevel: 9 }).toFile(dst);
  await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).png().toFile(maskOut);
  console.log("ok", W, H);
})();
