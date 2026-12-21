// perf.js — integrated portfolio performance (2026-12-21). window.__res = JSON.
// load: navigation / FCP / LCP / CLS / resources / fonts / images / heap. walk: one wheel gesture per step, top → end →
// top (as walk.js), with frame intervals, long animation frames, layout shifts and heap. idle: parked in Preview Payment
// and at the top, running animations per section (off-screen work), frame-loop pause flags.
window.__res = null;
(async () => {
  try {
    const sl = (m) => new Promise((r) => setTimeout(r, m));
    const out = { url: location.href, vw: innerWidth, vh: innerHeight };
    const ent = (t) => { const a = []; try { new PerformanceObserver((l) => a.push(...l.getEntries())).observe({ type: t, buffered: true }); } catch {} return a; };
    const lcpE = ent("largest-contentful-paint"), lsE = ent("layout-shift"), loafE = ent("long-animation-frame");
    await sl(300);
    const nav = performance.getEntriesByType("navigation")[0];
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    const lcp = lcpE[lcpE.length - 1];
    const cls = (a) => Math.round(a.filter((e) => !e.hadRecentInput).reduce((s, e) => s + e.value, 0) * 10000) / 10000;
    const res = performance.getEntriesByType("resource");
    const kind = (u) => (/\.(png|jpe?g|webp|avif|gif|svg)(\?|$)/i.test(u) ? "img" : /\.(woff2?|ttf|otf)(\?|$)/i.test(u) ? "font" : /\.js(\?|$)/i.test(u) ? "js" : /\.css(\?|$)/i.test(u) ? "css" : "other");
    const by = {};
    for (const r of res) { const k = kind(r.name); by[k] = by[k] || { n: 0, transferKB: 0, decodedKB: 0 }; by[k].n++; by[k].transferKB += r.transferSize / 1024; by[k].decodedKB += r.decodedBodySize / 1024; }
    for (const k in by) { by[k].transferKB = Math.round(by[k].transferKB); by[k].decodedKB = Math.round(by[k].decodedKB); }
    const cnt = {}; for (const r of res) cnt[r.name] = (cnt[r.name] || 0) + 1;
    const base = {}; for (const r of res) { if (kind(r.name) !== "img") continue; const b = r.name.split("?")[0].split("/").pop(); (base[b] = base[b] || new Set()).add(r.name.split("?")[0]); }
    const imgs = [...document.images];
    const broken = imgs.filter((i) => i.complete && i.currentSrc && i.naturalWidth === 0).map((i) => i.currentSrc.split("/").slice(-2).join("/"));
    const sized = (r) => res.find((x) => x.name === r);
    const over = imgs.filter((i) => i.naturalWidth && i.getBoundingClientRect().width > 0).map((i) => { const w = i.getBoundingClientRect().width * devicePixelRatio; const e = sized(i.currentSrc); return { f: i.currentSrc.split("/").pop().slice(0, 40), ratio: Math.round((i.naturalWidth / w) * 10) / 10, kb: e ? Math.round(e.decodedBodySize / 1024) : null }; }).filter((o) => o.ratio >= 2.5 && (o.kb || 0) >= 100).sort((a, b) => b.kb - a.kb);
    await document.fonts.ready;
    const fonts = {}; document.fonts.forEach((f) => { const k = f.family.replace(/["']/g, "") + "|" + f.status; fonts[k] = (fonts[k] || 0) + 1; });
    const mem = () => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576 * 10) / 10 : null);
    out.load = {
      ttfb: Math.round(nav.responseStart), dcl: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd), docKB: Math.round(nav.transferSize / 1024),
      fcp: fcp ? Math.round(fcp.startTime) : null, lcp: lcp ? { t: Math.round(lcp.startTime), el: lcp.element ? (lcp.element.tagName + "." + String(lcp.element.className).split(" ")[0]) : lcp.url.split("/").pop() } : null,
      clsLoad: cls(lsE), shifts: lsE.filter((e) => !e.hadRecentInput && e.value > 0.001).slice(0, 5).map((e) => ({ t: Math.round(e.startTime), v: Math.round(e.value * 10000) / 10000, src: (e.sources || []).slice(0, 2).map((s) => s.node ? (s.node.nodeName + "." + String(s.node.className || "").split(" ")[0]) : "?") })),
      resources: res.length, by, failed: res.filter((r) => r.responseStatus >= 400).map((r) => r.responseStatus + " " + r.name.split("/").slice(-2).join("/")),
      dupUrl: Object.entries(cnt).filter(([, n]) => n > 1).map(([u, n]) => n + "x " + u.split("/").slice(-2).join("/")).slice(0, 10),
      dupName: Object.entries(base).filter(([, s]) => s.size > 1).map(([b, s]) => b + " ×" + s.size).slice(0, 10),
      imgs: imgs.length, broken, oversized: over.slice(0, 8), fonts, heapMB: mem(), dom: document.getElementsByTagName("*").length,
    };
    // walk
    const ivs = []; let run = true, last = 0; const raf = (t) => { if (last) ivs.push(t - last); last = t; if (run) requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    const wheel = async (dy) => { for (let i = 0; i < 12; i++) { const e = new WheelEvent("wheel", { deltaY: dy, cancelable: true, bubbles: true }); window.dispatchEvent(e); if (!e.defaultPrevented) scrollBy(0, dy); await sl(16); } };
    const step = async (dy) => { const y0 = scrollY; const t0 = performance.now(); let tE = t0, ly = y0; while (performance.now() - t0 < 4500) { await sl(50); if (Math.abs(scrollY - ly) > 0.5) { ly = scrollY; tE = performance.now(); } if (performance.now() - tE > 400 && performance.now() - t0 > 1300) break; } return scrollY - y0; };
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const lsStart = lsE.length, loafStart = loafE.length; const tW = performance.now(); let steps = 0;
    const heap0 = mem();
    for (let k = 0; k < 220; k++) { await wheel(40); const d = await step(); steps++; if (scrollY >= max() - 1 && d === 0) break; }
    const heapEnd = mem();
    for (let k = 0; k < 260; k++) { await wheel(-40); await step(); steps++; if (scrollY <= 1) break; }
    await sl(1500);
    run = false;
    const s = ivs.slice().sort((a, b) => a - b); const q = (p) => Math.round(s[Math.floor(s.length * p)] * 10) / 10;
    const lo = loafE.slice(loafStart);
    out.walk = { steps, sec: Math.round((performance.now() - tW) / 1000), frames: ivs.length, p50: q(0.5), p95: q(0.95), p99: q(0.99), max: Math.round(s[s.length - 1]), over33: ivs.filter((v) => v > 33.4).length, over50: ivs.filter((v) => v > 50).length, over100: ivs.filter((v) => v > 100).length,
      loaf: lo.length, loafBlockingMs: Math.round(lo.reduce((a, e) => a + (e.blockingDuration || 0), 0)), loafMax: lo.length ? Math.round(Math.max(...lo.map((e) => e.duration))) : 0,
      loafScripts: lo.flatMap((e) => (e.scripts || []).map((x) => (x.sourceFunctionName || x.invoker || "?") + " " + Math.round(x.duration))).sort((a, b) => +b.split(" ").pop() - +a.split(" ").pop()).slice(0, 6),
      clsWalk: cls(lsE.slice(lsStart)), heapStart: heap0, heapAtEnd: heapEnd, heapBack: mem(), dom: document.getElementsByTagName("*").length };
    // idle: parked in Preview Payment (last part), then at the top
    const secOf = (el) => { const s = el && el.closest && el.closest("section, .sc, .dsk, [data-urs], [data-usr], .isf"); return s ? String(s.className || s.tagName).split(" ").slice(0, 2).join(".") : "?"; };
    const idle = async (label) => { await sl(2500); const l0 = loafE.length; const a = document.getAnimations().filter((x) => x.playState === "running"); const per = {}; for (const x of a) { const t = x.effect && x.effect.target; const k = secOf(t); per[k] = (per[k] || 0) + 1; }
      const vis = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
      const offRun = a.filter((x) => { const t = x.effect && x.effect.target; return t && t.getBoundingClientRect && !vis(t); }).length;
      await sl(3000); return { label, running: a.length, offscreenRunning: offRun, per, dataOff: document.querySelectorAll("[data-off]").length, loaf3s: loafE.length - l0 }; };
    const pay = document.querySelector(".pvq .pvp-railtrack");
    if (pay) { scrollTo({ top: Math.ceil(scrollY + pay.getBoundingClientRect().top) + 2, behavior: "instant" }); }
    const i1 = await idle("payment");
    scrollTo({ top: 0, behavior: "instant" });
    const i2 = await idle("top");
    out.idle = [i1, i2];
    window.__res = JSON.stringify(out);
  } catch (e) { window.__res = "ERR " + e.stack; }
})();
1;
