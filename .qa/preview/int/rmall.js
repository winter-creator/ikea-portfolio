// rmall.js — Reduced Motion, all rail parts on /proto/portfolio (2026-12-21): per step, the device scroll and the line dots at
// +150 ms must already equal the +1600 ms state (no tween / draw), no running animation except the note fade, no drive.
window.__res = null;
(async () => {
  try {
    const sl = (m) => new Promise((r) => setTimeout(r, m));
    const out = { reduce: matchMedia("(prefers-reduced-motion: reduce)").matches, parts: [] };
    for (const sec of document.querySelectorAll("section.pvp--rail")) {
      const rail = sec.querySelector(".pvp-railtrack");
      if (!rail) continue;
      const N = +getComputedStyle(rail).getPropertyValue("--n");
      const scs = () => [...sec.querySelectorAll(".ika-scroll:not([hidden]), .ikq-scroll")].map((e) => Math.round(e.scrollTop)).join(",");
      const dots = () => sec.querySelectorAll("svg.pvp-lines circle").length;
      const paths = () => [...sec.querySelectorAll("svg.pvp-lines path")].map((p) => p.getAttribute("stroke-dashoffset")).join(",");
      const anims = () => sec.getAnimations({ subtree: true }).filter((a) => a.playState === "running" && !(a instanceof CSSTransition && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest(".pv-note"))).map((a) => (a.animationName || a.transitionProperty) + "@" + String((a.effect && a.effect.target && a.effect.target.className) || "").split(" ")[0]).slice(0, 4);
      const p = { cls: sec.className.split(" ").find((c) => /^pv[a-z]$/.test(c)), N, steps: [] };
      for (let k = 0; k < N; k++) {
        const top = Math.ceil(scrollY + rail.getBoundingClientRect().top);
        const L = (rail.offsetHeight - innerHeight) / N;
        const y = Math.ceil(top + k * L) + 2;
        scrollTo({ top: y, behavior: "instant" });
        await sl(150);
        const a = { sc: scs(), dots: dots(), dash: paths(), an: anims(), run: sec.dataset.autoState || "" };
        await sl(1450);
        const b = { sc: scs(), dots: dots(), dash: paths(), an: anims() };
        p.steps.push({ k, same: a.sc === b.sc && a.dots === b.dots && a.dash === b.dash, a, b, moved: Math.round(scrollY) !== y });
      }
      out.parts.push(p);
    }
    window.__res = JSON.stringify(out);
  } catch (e) { window.__res = "ERR " + e.stack; }
})();
1;
