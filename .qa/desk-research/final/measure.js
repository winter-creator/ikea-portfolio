(() => {
  const R = (n) => Math.round(n * 100) / 100;
  const st = (s) => document.querySelector(`.dsk [data-stage="${s}"]`);
  const box = (e, o) => { const b = e.getBoundingClientRect(); return [R(b.left), R(b.top - o), R(b.width), R(b.height)]; };
  const ty = (e) => { const c = getComputedStyle(e); return { fs: c.fontSize, fw: c.fontWeight, lh: c.lineHeight, ls: c.letterSpacing, color: c.color, ff: c.fontFamily.split(",")[0], ta: c.textAlign }; };
  const lines = (e, o) => { // split text into rendered lines
    const out = []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { for (let i = 0; i < n.length; i++) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getClientRects()[0]; if (!b) continue; const top = Math.round(b.top - o); let L = out.find((l) => Math.abs(l.top - top) < 4); if (!L) { L = { top, left: b.left, right: b.right, text: "" }; out.push(L); } L.text += n.data[i]; L.left = Math.min(L.left, b.left); L.right = Math.max(L.right, b.right); } }
    return out.map((l) => ({ text: l.text, top: l.top, left: R(l.left), right: R(l.right) }));
  };
  const s1 = st(1), s2 = st(2); const o1 = s1.getBoundingClientRect().top, o2 = s2.getBoundingClientRect().top;
  const q1 = (s) => s1.querySelector(s), q2 = (s) => s2.querySelector(s);
  const cells = [...s1.querySelectorAll(".dsk-units span")];
  const res = {
    s1: {
      index: [...q1(".dsk-index").children].map((e) => ({ box: box(e, o1), ty: ty(e), t: e.textContent })),
      heading: { box: box(q1(".dsk-heading"), o1), ty: ty(q1(".dsk-heading")), lines: lines(q1(".dsk-heading"), o1) },
      body: { box: box(q1(".dsk__lead .dsk-body"), o1), ty: ty(q1(".dsk__lead .dsk-body")), lines: lines(q1(".dsk__lead .dsk-body"), o1) },
      cell0: box(cells[0], o1), cell5: box(cells[5], o1), cell10: box(cells[10], o1), cell99: box(cells[99], o1), cellRadius: getComputedStyle(cells[0]).borderRadius, cellBg: getComputedStyle(cells[0]).backgroundColor, fill: getComputedStyle(cells[0], "::after").backgroundColor,
      pair: [...q1(".dsk-pair").querySelectorAll("img, .dsk-logo__name, .dsk-pair > span[aria-hidden]")].map((e) => ({ tag: e.tagName, box: box(e, o1), t: e.textContent, ty: ty(e) })),
      num: { box: box(q1(".dsk-num"), o1), ty: ty(q1(".dsk-num")), lines: lines(q1(".dsk-num"), o1) },
      key: box(q1(".dsk-key"), o1), legend: { box: box(q1(".dsk-hero__key"), o1), ty: ty(q1(".dsk-hero__key")), lines: lines(q1(".dsk-hero__key"), o1) },
    },
    s2: {
      group: { box: box(q2(".dsk-group"), o2), ty: ty(q2(".dsk-group")), lines: lines(q2(".dsk-group"), o2) },
      lead: { box: box(q2(".dsk__lead2"), o2), ty: ty(q2(".dsk__lead2")), lines: lines(q2(".dsk__lead2"), o2) },
      head: [...q2(".dsk-vs__head").querySelectorAll("img, .dsk-logo__name")].map((e) => ({ tag: e.tagName, box: box(e, o2), t: e.textContent, ty: ty(e) })),
      headBox: box(q2(".dsk-vs__head"), o2),
      rows: [...s2.querySelectorAll(".dsk-vs__row")].map((r) => ({ box: box(r, o2), cells: [...r.children].map((c) => { const cs = getComputedStyle(c); return { box: box(c, o2), bt: cs.borderTopWidth + " " + cs.borderTopColor, bb: cs.borderBottomWidth + " " + cs.borderBottomColor, bg: cs.backgroundColor, ty: ty(c), lines: lines(c, o2), strong: [...c.querySelectorAll("strong")].map((s) => ({ t: s.textContent, rects: [...s.getClientRects()].map((b) => [R(b.left), R(b.top - o2), R(b.width), R(b.height)]) })) }; }) })),
    },
  };
  return JSON.stringify(res);
})()
