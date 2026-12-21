// trace-win.js <trace.json> <markName> <fromMs> <toMs> [minMs] — stream a (single-line) Chrome trace and list the
// complete events (ph X) at least minMs long that overlap [mark + from, mark + to], with process / thread names.
const fs = require("fs");
const [file, mark, from, to, minMs = "8"] = process.argv.slice(2);
const names = { p: {}, t: {} };
const evs = [];
let markTs = null;
const handle = (o) => {
  if (o.ph === "M") {
    if (o.name === "process_name") names.p[o.pid] = o.args.name;
    if (o.name === "thread_name") names.t[o.pid + ":" + o.tid] = o.args.name;
    return;
  }
  if (o.name === mark && markTs == null) markTs = o.ts;
  if (o.ph === "X" && o.dur >= +minMs * 1000) evs.push(o);
};
// brace-depth scanner over the stream (strings aware)
let depth = 0, inStr = false, esc = false, buf = "", started = false;
const rs = fs.createReadStream(file, { encoding: "utf8", highWaterMark: 1 << 20 });
rs.on("data", (chunk) => {
  for (let i = 0; i < chunk.length; i++) {
    const c = chunk[i];
    if (!started) { if (c === "[") started = true; continue; }
    if (depth > 0) buf += c;
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') { inStr = true; continue; }
    if (c === "{") { if (depth === 0) buf = "{"; depth++; }
    else if (c === "}") { depth--; if (depth === 0) { try { handle(JSON.parse(buf)); } catch (e) {} buf = ""; } }
  }
});
rs.on("end", () => {
  if (markTs == null) return console.log("mark not found");
  const a = markTs + +from * 1000, b = markTs + +to * 1000;
  const hit = evs.filter((e) => e.ts < b && e.ts + e.dur > a).sort((x, y) => x.ts - y.ts);
  for (const e of hit) {
    const args = JSON.stringify(e.args || {}).slice(0, 160);
    console.log(`${((e.ts - markTs) / 1000).toFixed(1).padStart(7)} +${(e.dur / 1000).toFixed(1).padStart(6)}ms  ${(names.p[e.pid] || e.pid)}/${names.t[e.pid + ":" + e.tid] || e.tid}  ${e.cat}  ${e.name}  ${args}`);
  }
});
