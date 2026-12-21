// in-page: dump every element of the Desk Research section (DOM order): tag, text, rect relative to section, key styles
(() => {
  const sec = document.querySelector("[data-drr]");
  const R = (n) => Math.round(n * 10) / 10;
  const s0 = sec.getBoundingClientRect();
  const K = ["display", "color", "backgroundColor", "backgroundImage", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "textAlign", "borderTop", "borderBottom", "borderRadius", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "opacity", "gridTemplateColumns", "justifyContent", "alignItems", "maxWidth", "minHeight"];
  const out = [...sec.querySelectorAll("*")].map((e) => {
    const b = e.getBoundingClientRect();
    const cs = getComputedStyle(e);
    const st = {};
    K.forEach((k) => (st[k] = cs[k]));
    const ca = getComputedStyle(e, "::after");
    return [e.tagName, (e.childElementCount ? "" : e.textContent).slice(0, 24), R(b.left - s0.left), R(b.top - s0.top), R(b.width), R(b.height), JSON.stringify(st), ca.content !== "none" ? ca.backgroundColor + "|" + ca.opacity : ""];
  });
  return JSON.stringify({ secH: R(s0.height), n: out.length, out });
})()
