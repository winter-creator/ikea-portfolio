// heads.js — Part Head body after the user's Figma edit (2026-12-21): per part, rendered lines per paragraph vs the
// Figma lines (manual breaks), paragraph gap, line-height, body / lead width, overflow of the column, ink keys left.
window.__res = null;
(async () => {
  try {
    const sl = (m) => new Promise((r) => setTimeout(r, m));
    const lines = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return new Set([...rg.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top))).size; };
    const out = [];
    for (const head of document.querySelectorAll(".pva-head")) {
      head.scrollIntoView({ block: "center" });
      await sl(400);
      const kick = head.querySelector(".pv-kicker")?.textContent;
      const box = head.querySelector(".pv-intro2");
      if (!box) { out.push({ kick, intro2: false }); continue; }
      const ps = [...box.querySelectorAll(".pv-p")];
      const col = head.getBoundingClientRect();
      const rows = ps.map((p, i) => {
        const cs = getComputedStyle(p);
        const want = p.classList.contains("pv-p--lead") ? null : (p.textContent.match(/\n/g) || []).length + 1;
        const r = p.getBoundingClientRect();
        const next = ps[i + 1] ? ps[i + 1].getBoundingClientRect().top - r.bottom : null;
        // natural width of each written line in the web font (nowrap clone)
        const nat = p.textContent.split("\n").map((t) => { const s = document.createElement("span"); s.textContent = t.trim(); s.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit"; p.appendChild(s); const w = Math.round(s.getBoundingClientRect().width); s.remove(); return w; });
        return { role: [...p.classList].find((c) => c.startsWith("pv-p--") && c !== "pv-p--br"), br: p.classList.contains("pv-p--br"), lines: lines(p), want, w: Math.round(r.width), nat, lh: cs.lineHeight, ws: cs.whiteSpace, gapNext: next == null ? null : Math.round(next), keys: p.querySelectorAll(".pv-key").length };
      });
      const br = box.getBoundingClientRect();
      out.push({ kick, colW: Math.round(col.width), bodyW: Math.round(br.width), left: Math.round(br.left), right: Math.round(br.right), vw: innerWidth, overflow: br.left < 0 || br.right > innerWidth, align: getComputedStyle(head).textAlign, rows });
    }
    window.__res = JSON.stringify(out);
  } catch (e) { window.__res = "ERR " + e.stack; }
})();
1;
