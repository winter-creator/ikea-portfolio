// cartcrop.cjs <shot.png> <x> <y> <w> <h> <out.png> — crop around the cart button (+24px margin), upscale ×4 nearest
const [, , f, x, y, w, h, o] = process.argv; const s = require(require("path").resolve(__dirname, "../../node_modules/sharp"));
const m = 24; s(f).extract({ left: +x - m, top: +y - m, width: +w + 2 * m + 120, height: +h + 2 * m }).resize({ width: (+w + 2 * m + 120) * 4, kernel: "nearest" }).toFile(o).then(() => console.log("ok", o));
