// rmint.js — Payment under Reduced Motion on the INTEGRATED page (/proto/portfolio, 2026-12-21). Per step 20–24:
// stage reached by plain scroll (RM = no drive), then at +150 ms and +1600 ms and +4600 ms: running animations /
// transitions in the whole Payment section (device, lines, notes), app page scroll (instant, constant), guide state,
// line dots (count, app-y), open delivery menu, push layer. Then a direct 배송 방법 tap: menu animation off, the
// connection line stays on its target. Result in window.__res.
window.__res = null;
(async () => {
  try {
    const sl = (m) => new Promise((r) => setTimeout(r, m));
    const sec = document.querySelector(".pvq");
    const rail = sec.querySelector(".pvp-railtrack");
    const app = [...sec.querySelectorAll(".ika")].find((a) => !a.closest("[inert]") && !a.parentElement.closest(".ika"));
    const ikq = sec.querySelector(".ikq");
    const scr = ikq.querySelector(".ikq-scroll");
    const svg = sec.querySelector("svg.pvp-lines");
    const N = +getComputedStyle(rail).getPropertyValue("--n");
    const running = () => sec.getAnimations({ subtree: true }).filter((a) => a.playState === "running").map((a) => (a instanceof CSSTransition ? "T:" + a.transitionProperty + "@" + String((a.effect && a.effect.target && a.effect.target.className) || "").split(" ")[0] : a instanceof CSSAnimation ? "A:" + a.animationName : "W")).slice(0, 6);
    const sr = () => app.querySelector(".ika-screen").getBoundingClientRect();
    const dots = () => { const r = sr(); return svg ? [...svg.querySelectorAll("g")].filter((g) => getComputedStyle(g).opacity !== "0" && g.style.opacity !== "0").map((g) => { const c = g.querySelector("circle"); return c ? Math.round((+c.getAttribute("cy") - r.top) / (r.width / 390)) : null; }).filter((v) => v != null) : []; };
    const snap = () => ({ anims: running(), page: Math.round(scr.scrollTop), g: ikq.dataset.g || app.dataset.g || "", dots: dots(), menu: !!ikq.querySelector(".ikq-menu"), demo: app.hasAttribute("data-demo"), live: [...sec.querySelectorAll('.pv-note[data-live="1"] .pv-note__n')].map((e) => e.textContent).join("+") });
    const out = { reduce: matchMedia("(prefers-reduced-motion: reduce)").matches, N, fromLayer: !!ikq.querySelector(".ikq-from"), pushed: ikq.hasAttribute("data-pushed"), bnb: !!ikq.querySelector(".ika-bottom"), steps: [] };
    for (let k = 0; k < N; k++) {
      const top = Math.ceil(scrollY + rail.getBoundingClientRect().top);
      const L = (rail.offsetHeight - innerHeight) / N;
      const y = Math.ceil(top + k * L) + 2;
      scrollTo({ top: y, behavior: "instant" });
      await sl(150);
      const a = snap();
      a.driven = Math.round(scrollY) !== y; // RM: no drive may move the page
      await sl(1450);
      const b = snap();
      await sl(3000);
      const c = snap();
      out.steps.push({ k, at150: a, at1600: b, at4600: c });
    }
    // direct manipulation on the delivery step (22 = stage 2): open the delivery menu by a real click
    {
      const top = Math.ceil(scrollY + rail.getBoundingClientRect().top);
      const L = (rail.offsetHeight - innerHeight) / N;
      scrollTo({ top: Math.ceil(top + 2 * L) + 2, behavior: "instant" });
      await sl(1600);
      const btn = ikq.querySelector(".ikq-ship") || [...ikq.querySelectorAll("button")].find((b) => /배송/.test(b.textContent || ""));
      const d0 = dots();
      btn && btn.click();
      await sl(30);
      const m = ikq.querySelector(".ikq-menu");
      const r = { button: !!btn, menuOpen: !!m, menuAnim: m ? getComputedStyle(m).animationName : null, running: running(), dotsBefore: d0 };
      await sl(500);
      r.dotsAfter = dots();
      r.page = Math.round(scr.scrollTop);
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await sl(200);
      r.escClosed = !ikq.querySelector(".ikq-menu");
      if (r.escClosed) { btn.click(); await sl(100); document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); await sl(200); r.outsideClosed = !ikq.querySelector(".ikq-menu"); }
      out.direct = r;
    }
    window.__res = JSON.stringify(out);
  } catch (e) { window.__res = "ERR " + e.stack; }
})();
1;
