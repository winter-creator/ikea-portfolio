// catplp.js — Category 11 → PLP drive timeline (2026-12-21). Arrive on Category stage 2 (11) with a real gesture
// (the handoff needs act === 2), then one wheel gesture into the PLP head; sample every frame for 1600 ms:
// visible height of the Category device and of the PLP device, the PLP --push, open-card height in the Category
// device and in the PLP's CategoryFrom (the screen under the push), selected tab. Result in window.__res.
window.__res = null;
(async () => {
  try {
    const sl = (m) => new Promise((r) => setTimeout(r, m));
    const app = (s) => [...document.querySelector(s).querySelectorAll(".ika")].find((a) => !a.closest("[inert]") && !a.parentElement.closest(".ika"));
    const wheel = async () => { for (let i = 0; i < 12; i++) { const e = new WheelEvent("wheel", { deltaY: 40, cancelable: true, bubbles: true }); dispatchEvent(e); if (!e.defaultPrevented) scrollBy(0, 40); await sl(16); } };
    const sec = document.querySelector(".pvc");
    const t = sec.querySelector(".pvp-railtrack");
    const n = +getComputedStyle(t).getPropertyValue("--n");
    const top = Math.ceil(scrollY + t.getBoundingClientRect().top);
    const L = (t.offsetHeight - innerHeight) / n;
    scrollTo(0, Math.ceil(top + (n - 2) * L) + 2); // stage 1 (10)
    await sl(2500);
    await wheel(); // → stage 2 (11), a real drive so act === 2
    await sl(3500);
    const ca = app(".pvc");
    const plp = document.querySelector(".pvl");
    const vis = (el) => { if (!el) return 0; const r = el.getBoundingClientRect(); return Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) / r.height; };
    const openH = (root) => { const p = root && root.querySelector(".ikc-pill[data-open]"); return p ? Math.round(p.getBoundingClientRect().height) : 0; };
    const before = { tab: ca.querySelector(".ikc-tab[aria-selected=true]")?.textContent, y: scrollY };
    const rows = [];
    const t0 = performance.now();
    let go = true;
    const loop = () => {
      const now = performance.now() - t0;
      const pa = app(".pvl");
      const ikp = plp.querySelector(".ikp");
      const from = plp.querySelector(".ikc"); // CategoryFrom inside the PLP device
      rows.push({
        t: Math.round(now),
        cv: +vis(ca).toFixed(2),
        pv: +vis(pa).toFixed(2),
        push: ikp ? +(+getComputedStyle(ikp).getPropertyValue("--push") || 0).toFixed(2) : null,
        ch: openH(ca),
        fh: openH(from),
        tab: ca.querySelector(".ikc-tab[aria-selected=true]")?.textContent,
        y: Math.round(scrollY),
      });
      if (now < 1600 && go) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    await wheel(); // → PLP head (handoff starts)
    await sl(1700);
    go = false;
    // summary: last frame with the Category device ≥ 10 % visible; first frame with the card fully open (≥ 300 px)
    const lastCat = [...rows].reverse().find((r) => r.cv >= 0.1);
    const fin = rows[rows.length - 1].ch; const open = rows.find((r) => fin && r.ch >= fin * 0.97);
    const openF = rows.find((r) => r.fh > 0);
    const start = rows.find((r) => r.ch > 0);
    const tab = rows.find((r) => r.tab === "제품");
    const full = [...rows].reverse().find((r) => r.cv >= 0.99);
    window.__res = JSON.stringify({
      before, frames: rows.length,
      tabAt: tab && tab.t, cardStart: start && { t: start.t, cv: start.cv, push: start.push },
      cardOpen: open && { t: open.t, cv: open.cv, push: open.push }, catFullUntil: full && full.t,
      lastCatVisible: lastCat && lastCat.t, fromCardOpenAt: openF && openF.t,
      end: rows[rows.length - 1],
    });
  } catch (e) {
    window.__res = "ERR " + e.stack;
  }
})();
1;
