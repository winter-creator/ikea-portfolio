// scfirst.js — why the FIRST Showcase drive after load ends late (2026-12-21). From the top: Cover drive (f0), then
// the Showcase drive (f1), then the same pair again after scrolling back (warm). For each Showcase drive: drive t0 /
// dur / measured ms, rAF gaps > 34 ms (relative to t0), long-animation-frame entries with script attribution, long
// tasks, resources that started during the drive, image decodes pending, fonts. Result in window.__res.
window.__res = null;
(async () => {
  try {
    const sl = (m) => new Promise((r) => setTimeout(r, m));
    const wheel = async (dy) => { for (let i = 0; i < 12; i++) { const e = new WheelEvent("wheel", { deltaY: dy, cancelable: true, bubbles: true }); dispatchEvent(e); if (!e.defaultPrevented) scrollBy(0, dy); await sl(16); } };
    const loaf = [], lt = [];
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => loaf.push(e))).observe({ type: "long-animation-frame", buffered: false }); } catch (e) {}
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => lt.push(e))).observe({ type: "longtask", buffered: false }); } catch (e) {}
    const sc = document.querySelector(".sc-b") || document.querySelector("[data-auto-state].sc-b");
    const host = [...document.querySelectorAll("[data-auto-run]")];
    const drive = async (label) => {
      const el = document.querySelector(".sc .sc-b") || sc;
      const before = el && el.dataset.autoDone;
      const frames = [];
      let go = true;
      const f = (t) => { frames.push(t); if (go) requestAnimationFrame(f); };
      requestAnimationFrame(f);
      const T = performance.now(); performance.mark("scdrive-" + label.split(" ")[1]);
      const rs0 = performance.getEntriesByType("resource").length;
      const l0 = loaf.length, t0l = lt.length;
      await wheel(40);
      for (let i = 0; i < 80 && el.dataset.autoDone === before; i++) await sl(50);
      await sl(300);
      go = false;
      const run = JSON.parse(el.dataset.autoRun || "{}");
      const done = JSON.parse(el.dataset.autoDone || "{}");
      // drive t0 ≈ the first frame after the gesture start where state became running; use done.ms back from the end
      const endT = frames.find((t, i) => i && frames[i] - frames[i - 1] >= 0 && Math.abs(window.scrollY - done.y) < 2 && t > T + done.ms * 0.9) || null;
      const gaps = [];
      for (let i = 1; i < frames.length; i++) { const d = frames[i] - frames[i - 1]; if (d > 34) gaps.push({ at: Math.round(frames[i - 1] - T), gap: Math.round(d) }); }
      const res = performance.getEntriesByType("resource").slice(rs0).map((r) => ({ n: r.name.split("/").pop().slice(0, 40), st: Math.round(r.startTime - T), dur: Math.round(r.duration), sz: r.transferSize }));
      const lf = loaf.slice(l0).map((e) => ({ st: Math.round(e.startTime - T), dur: Math.round(e.duration), block: Math.round(e.blockingDuration || 0), render: Math.round(e.renderStart ? e.renderStart - e.startTime : 0), style: Math.round(e.styleAndLayoutStart ? e.startTime + e.duration - e.styleAndLayoutStart : 0), scripts: (e.scripts || []).map((s) => ({ inv: (s.invoker || "").slice(0, 60), src: (s.sourceURL || "").split("/").pop().slice(0, 40), fn: s.sourceFunctionName, dur: Math.round(s.duration), forced: Math.round(s.forcedStyleAndLayoutDuration || 0) })) }));
      const lts = lt.slice(t0l).map((e) => ({ st: Math.round(e.startTime - T), dur: Math.round(e.duration) }));
      return { label, run, done, gaps, loaf: lf, longtask: lts, res, fonts: document.fonts.status };
    };
    scrollTo(0, 0); await sl(2500);
    const out = [];
    if (false) { const imgs=[...document.querySelectorAll(".sc img")]; const t=performance.now(); await Promise.all(imgs.map(i=>i.decode().catch(()=>{}))); out.push({predecode:imgs.length, ms:Math.round(performance.now()-t), lazy:imgs.filter(i=>i.loading==="lazy").length, notLoaded:imgs.filter(i=>!i.complete).length}); }
    await wheel(40); await sl(2200); // Cover drive (f0)
    out.push(await drive("showcase cold")); out.push({T0abs: performance.timeOrigin}); if (window.__once) { window.__res = JSON.stringify(out); return; }
    await sl(1500);
    scrollTo(0, 0); await sl(2500);
    await wheel(40); await sl(2200);
    out.push(await drive("showcase warm"));
    window.__res = JSON.stringify(out);
  } catch (e) { window.__res = "ERR " + e.stack; }
})();
1;
