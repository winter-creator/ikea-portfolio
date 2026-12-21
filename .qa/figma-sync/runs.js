// runs.js — read caps.html (the 2026-12-19 web capture used for the Figma sync) and list every text run in document
// order per capture with the computed type of its element: family, weight, size, line-height, letter-spacing, align,
// color, opacity. Output: runs.json (used to restore Live Device typography in Figma). No browser needed.
const fs = require("fs");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "caps.html"), "utf8");
const VOID = new Set(["img", "br", "hr", "input", "meta", "link", "source", "wbr", "path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "use", "stop"]);
const pick = (st, k) => { const m = st.match(new RegExp("(?:^|;)" + k + ":([^;]*)")); return m ? m[1].trim() : null; };
const ent = (s) => s.replace(/&nbsp;/g, "\u00a0").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const caps = [];
let cur = null;
const stack = [];
const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g;
let m;
while ((m = re.exec(src))) {
  if (m[0].startsWith("<!--")) continue;
  if (m[5] !== undefined) {
    if (!cur) continue;
    const t = ent(m[5]);
    if (!t.trim()) continue;
    const top = stack[stack.length - 1];
    if (!top || top.svg) continue;
    const st = top.style;
    cur.runs.push({
      t: t.replace(/\s+/g, " ").trim(),
      fam: (pick(st, "font-family") || "").split(",")[0].replace(/"/g, ""),
      fw: pick(st, "font-weight"), fs: pick(st, "font-size"), lh: pick(st, "line-height"), ls: pick(st, "letter-spacing"),
      ta: pick(st, "text-align"), c: pick(st, "color"), op: top.op,
    });
    continue;
  }
  const close = m[1] === "/", tag = m[2].toLowerCase(), attrs = m[3] || "";
  if (close) { if (stack.length) stack.pop(); continue; }
  const sm = attrs.match(/style="([^"]*)"/);
  const style = sm ? ent(sm[1]) : "";
  const nm = attrs.match(/data-name="([^"]*)"/);
  if (nm && /class="cap"/.test(attrs)) { cur = { name: ent(nm[1]), runs: [] }; caps.push(cur); }
  const parent = stack[stack.length - 1];
  const op = (parent ? parent.op : 1) * (parseFloat(pick(style, "opacity") || "1") || 1);
  const node = { tag, style: style || (parent ? parent.style : ""), svg: tag === "svg" || (parent && parent.svg), op };
  if (VOID.has(tag) || m[4] === "/") continue;
  stack.push(node);
}
fs.writeFileSync(path.join(__dirname, "runs.json"), JSON.stringify(caps.map((c) => ({ name: c.name, runs: c.runs }))));
for (const c of caps) {
  const w = {};
  for (const r of c.runs) w[r.fam + " " + r.fw] = (w[r.fam + " " + r.fw] || 0) + 1;
  console.log(c.name, c.runs.length, JSON.stringify(w));
}
