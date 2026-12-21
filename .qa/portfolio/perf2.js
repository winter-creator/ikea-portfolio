// perf2.js — details for perf.js findings: font files, off-screen running animations, long frames / layout shifts by section
window.__res = null;
(async () => {
  try {
    const sl = (m) => new Promise((r) => setTimeout(r, m));
    const fontsRes = performance.getEntriesByType("resource").filter((r) => /\.(woff2?|ttf|otf)/.test(r.name)).map((r) => ({ f: r.name.split("/").pop().slice(0, 50), kb: Math.round(r.transferSize / 1024), t: Math.round(r.startTime), init: r.initiatorType }));
    const SECS = [["cover", ".sc .hy-cover"], ["showcase", ".sc .sc-b"], ["overview", ".sc .ov"], ["desk", ".dsk"], ["ur", "[data-urs]"], ["us", "[data-usr]"], ["insight", ".isf"], ["pv", ".pv-final"]];
    const at = () => { const y = innerHeight / 2; let n = "-"; for (const [k, q] of SECS) { const e = document.querySelector(q); if (!e) continue; const r = e.getBoundingClientRect(); if (r.top <= y && r.bottom >= y) n = k; } return n; };
    const desc = (a) => { const t = a.effect && a.effect.target; return (a.animationName || a.transitionProperty || "waapi") + "@" + (t ? (t.tagName + "." + String(t.className || "").split(" ")[0]) : "?") + (a.effect && a.effect.getTiming ? " it=" + a.effect.getTiming().iterations : ""); };
    const offAnims = () => document.getAnimations().filter((a) => a.playState === "running").filter((a) => { const t = a.effect && a.effect.target; if (!t) return false; const r = t.getBoundingClientRect(); return !(r.bottom > 0 && r.top < innerHeight); }).map(desc);
    const lsE = []; new PerformanceObserver((l) => lsE.push(...l.getEntries().map((e) => ({ v: e.value, t: e.startTime, sec: at(), y: Math.round(scrollY), src: (e.sources || []).slice(0, 3).map((s) => s.node ? s.node.nodeName + "." + String(s.node.className || "").split(" ")[0] : "?") })))).observe({ type: "layout-shift" });
    const long = []; let last = 0, run = true; const raf = (t) => { if (last && t - last > 50) long.push({ ms: Math.round(t - last), sec: at(), y: Math.round(scrollY) }); last = t; if (run) requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    const wheel = async (dy) => { for (let i = 0; i < 12; i++) { const e = new WheelEvent("wheel", { deltaY: dy, cancelable: true, bubbles: true }); window.dispatchEvent(e); if (!e.defaultPrevented) scrollBy(0, dy); await sl(16); } };
    const step = async () => { const t0 = performance.now(); let tE = t0, ly = scrollY; while (performance.now() - t0 < 4500) { await sl(50); if (Math.abs(scrollY - ly) > 0.5) { ly = scrollY; tE = performance.now(); } if (performance.now() - tE > 400 && performance.now() - t0 > 1300) break; } };
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const offBySec = {};
    for (let k = 0; k < 220; k++) { await wheel(40); await step(); const s = at(); if (!offBySec[s]) offBySec[s] = offAnims().slice(0, 12); if (scrollY >= max() - 1) break; }
    run = false;
    window.__res = JSON.stringify({ fontsRes, long, shifts: lsE.filter((e) => e.v > 0.0005).map((e) => ({ ...e, v: Math.round(e.v * 10000) / 10000, t: Math.round(e.t) })), offBySec });
  } catch (e) { window.__res = "ERR " + e.stack; }
})();
1;
