// node cmp.js base.json new.json -> differences (ignoring class names; styles + geometry)
const fs = require("fs");
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
const d = [];
if (a.secH !== b.secH) d.push(`secH ${a.secH} -> ${b.secH}`);
if (a.n !== b.n) d.push(`count ${a.n} -> ${b.n}`);
for (let i = 0; i < Math.min(a.n, b.n); i++) {
  const x = a.out[i], y = b.out[i];
  for (let k = 0; k < x.length; k++) if (x[k] !== y[k]) {
    if (k === 6) { const p = JSON.parse(x[6]), q = JSON.parse(y[6]); for (const s in p) if (p[s] !== q[s]) d.push(`#${i} ${x[0]} "${x[1]}" ${s}: ${p[s]} -> ${q[s]}`); }
    else d.push(`#${i} ${x[0]} "${x[1]}" f${k}: ${x[k]} -> ${y[k]}`);
  }
}
console.log(d.length ? d.slice(0, 40).join("\n") + (d.length > 40 ? `\n…${d.length - 40} more` : "") : "IDENTICAL");
