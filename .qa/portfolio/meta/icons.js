// icons.js — head icon / OG tags + decode every icon in Chrome (ICO frames via <img> at 16/32/48). Result in window.__res.
window.__res = null;
(async () => {
  const links = [...document.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"],link[rel="shortcut icon"]')]
    .map(l => ({ rel: l.rel, href: l.getAttribute("href"), sizes: l.getAttribute("sizes"), type: l.type }));
  const meta = {};
  for (const m of document.querySelectorAll('meta[property^="og:"],meta[name^="twitter:"],meta[name="description"],meta[name="robots"],link[rel="canonical"]'))
    meta[m.getAttribute("property") || m.getAttribute("name") || m.rel] = (m.content || m.href || "").slice(0, 90);
  const dec = src => new Promise(r => { const i = new Image(); i.onload = () => r({ w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => r("ERR"); i.src = src; });
  const out = [];
  for (const p of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/opengraph-image.png"]) {
    const res = await fetch(p, { cache: "no-store" });
    out.push({ p, status: res.status, type: res.headers.get("content-type"), bytes: (await res.arrayBuffer()).byteLength, img: await dec(p) });
  }
  // ICO pixel check: draw at 16 and sample the corner (bg) and centre (yellow) — proves frames render, not just header
  const c = document.createElement("canvas"); c.width = c.height = 16; const g = c.getContext("2d");
  const ico = new Image(); await new Promise(r => { ico.onload = r; ico.onerror = r; ico.src = "/favicon.ico"; });
  g.drawImage(ico, 0, 0, 16, 16); const px = (x, y) => [...g.getImageData(x, y, 1, 1).data].join(",");
  window.__res = JSON.stringify([{ title: document.title, lang: document.documentElement.lang }, { links }, { meta }, ...out,
    { ico16: { corner: px(0, 0), yellow: px(3, 3), blue: px(4, 10) } }]);
})();
