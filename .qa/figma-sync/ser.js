// ser.js — serialize a live element into self-contained HTML (computed styles inlined, pseudo-elements as spans,
// images / backgrounds / fonts as data URIs, scroll offsets applied). window.__cap(name, el) → stores into __caps.
window.__caps = window.__caps || [];
window.__dataUri = window.__dataUri || {};
const SKIP = /^(transition|animation|will-change|cursor|pointer-events|user-select|caret|scroll|overscroll|touch-action|content-visibility|contain|view-transition|-webkit-tap)/;
function styleStr(cs, extra) {
  let s = '';
  for (let i = 0; i < cs.length; i++) { const p = cs[i]; if (SKIP.test(p)) continue; const v = cs.getPropertyValue(p); if (v === '') continue; s += p + ':' + v + ';'; }
  return s + (extra || '');
}
async function toData(url) {
  if (!url || url.startsWith('data:')) return url;
  if (window.__dataUri[url]) return window.__dataUri[url];
  try { const b = await (await fetch(url)).blob(); const d = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); window.__dataUri[url] = d; return d; } catch (e) { return url; }
}
window.__cap = function (name, root) {
  const r = root.getBoundingClientRect();
  const urls = new Set();
  const walk = (src) => {
    if (src.nodeType === 3) return document.createTextNode(src.textContent);
    if (src.nodeType !== 1) return null;
    const cs = getComputedStyle(src);
    if (cs.display === 'none') return null;
    const tag = src.tagName.toLowerCase();
    const isSvg = src instanceof SVGElement;
    let dst;
    if (isSvg) { dst = src.cloneNode(true); dst.setAttribute('style', styleStr(cs)); return dst; }
    if (tag === 'img' && /url\(/.test(cs.maskImage || cs.webkitMaskImage || '')) { const m = (cs.maskImage || cs.webkitMaskImage).match(/url\("?([^")]+)"?\)/)[1]; dst = document.createElement('div'); dst.setAttribute('style', styleStr(cs).replace(/(^|;)(-webkit-)?mask[^;]*;/g, '$1') + 'background:none;'); dst.setAttribute('data-mask', m); dst.setAttribute('data-color', cs.backgroundColor); dst.setAttribute('data-w', src.getBoundingClientRect().width); dst.setAttribute('data-h', src.getBoundingClientRect().height); return dst; }
    if (tag === 'img') { dst = document.createElement('img'); const u = src.currentSrc || src.src; urls.add(u); dst.setAttribute('src', u); dst.setAttribute('style', styleStr(cs)); return dst; }
    if (tag === 'input' || tag === 'textarea') { dst = document.createElement('div'); dst.setAttribute('style', styleStr(cs, 'display:flex;align-items:center;overflow:hidden;white-space:nowrap;')); const ph = !src.value; dst.textContent = src.value || src.placeholder || ''; if (ph) { const pc = getComputedStyle(src, '::placeholder').color; dst.style.color = pc; } return dst; }
    dst = document.createElement(/^(button|a|section|header|figure|figcaption|ol|ul|li|p|span|b|strong|em|i|small|h1|h2|h3|h4|h5|h6|nav|main|label|dl|dt|dd|table|tr|td|th|tbody|caption)$/.test(tag) ? tag : 'div');
    let extra = '';
    const bg = cs.backgroundImage; if (bg && bg.includes('url(')) bg.replace(/url\("?([^")]+)"?\)/g, (_, u) => { urls.add(u); return _; });
    // scroll offsets: children shifted, box clips
    const st = src.scrollTop, sl = src.scrollLeft;
    if (src.childNodes.length && [...src.childNodes].every(c => c.nodeType === 3) && src.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(src); const lines = new Set([...rg.getClientRects()].map(q => Math.round(q.top))); if (lines.size === 1) extra += 'white-space:nowrap;'; }
    dst.setAttribute('style', styleStr(cs, extra));
    const pseudo = (which) => { const p = getComputedStyle(src, which); if (!p || p.content === 'none' || p.content === 'normal' || p.display === 'none') return null; const sp = document.createElement('span'); sp.setAttribute('style', styleStr(p)); const c = p.content; if (/^".*"$/.test(c)) sp.textContent = c.slice(1, -1).replace(/\\"/g, '"'); else if (c.startsWith('attr(')) sp.textContent = src.getAttribute(c.slice(5, -1)) || ''; const pb = p.backgroundImage; if (pb && pb.includes('url(')) pb.replace(/url\("?([^")]+)"?\)/g, (_, u) => { urls.add(u); return _; }); return sp; };
    const b = pseudo('::before'); if (b) dst.appendChild(b);
    for (const c of src.childNodes) { const k = walk(c); if (k) { if ((st || sl) && k.nodeType === 1) { const t = k.style.transform; k.style.transform = `translate(${-sl}px, ${-st}px)` + (t && t !== 'none' ? ' ' + t : ''); } dst.appendChild(k); } }
    const a = pseudo('::after'); if (a) dst.appendChild(a);
    if (st || sl) dst.style.overflow = 'hidden';
    return dst;
  };
  const clone = walk(root);
  clone.style.margin = '0'; clone.style.position = 'relative'; clone.style.left = '0'; clone.style.top = '0'; clone.style.transform = 'none';
  clone.style.width = r.width + 'px'; clone.style.height = r.height + 'px';
  const wrap = document.createElement('div'); wrap.className = 'cap'; wrap.setAttribute('data-name', name); wrap.setAttribute('style', `position:relative;width:${r.width}px;height:${r.height}px;overflow:hidden;margin:0 0 40px 0;`); wrap.appendChild(clone);
  window.__caps.push({ name, html: wrap.outerHTML, urls: [...urls] });
  return name + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' urls ' + urls.size;
};
window.__build = async function () {
  const all = new Set(window.__caps.flatMap(c => c.urls));
  for (const u of all) await toData(u);
  let fonts = '';
  for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const ru of rules) { if (ru instanceof CSSFontFaceRule && /pretendard|noto/i.test(ru.cssText)) { let t = ru.cssText; const m = [...t.matchAll(/url\("?([^")]+)"?\)/g)]; for (const x of m) { if (/\.woff2/.test(x[1]) && /pretendard/i.test(t)) t = t.replace(x[1], await toData(x[1])); } if (/pretendard/i.test(t)) fonts += t + '\n'; } } }
  let body = window.__caps.map(c => c.html).join('\n');
  const svgs = {};
  for (const m of new Set([...body.matchAll(/data-mask="([^"]+)"/g)].map(x => x[1].replace(/&amp;/g, '&')))) { try { svgs[m] = await (await fetch(m)).text(); } catch (e) {} }
  body = body.replace(/<div([^>]*?)data-mask="([^"]+)" data-color="([^"]+)" data-w="([^"]+)" data-h="([^"]+)"><\/div>/g, (all, pre, m, col, w, h) => { let sv = svgs[m.replace(/&amp;/g, '&')]; if (!sv) return all; sv = sv.replace(/<\?xml[^>]*>/, '').replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="' + col + '"').replace(/<svg/, '<svg width="' + w + '" height="' + h + '"'); if (!/fill="/.test(sv)) sv = sv.replace(/<svg/, '<svg fill="' + col + '"'); return '<div' + pre + '>' + sv + '</div>'; });
  for (const [u, d] of Object.entries(window.__dataUri)) body = body.split(u).join(d).split(u.replace(/&/g, '&amp;')).join(d);
  body = body.replace(/__pretendard_Fallback_[a-z0-9]+/gi,"Pretendard").replace(/__pretendard_[a-z0-9]+/gi,"Pretendard").replace(/__Noto_Sans_KR_Fallback_[a-z0-9]+/gi,"Noto Sans KR").replace(/__Noto_Sans_KR_[a-z0-9]+/gi,"Noto Sans KR");
  fonts = fonts.replace(/__pretendard_[a-z0-9]+/gi,"Pretendard");
  window.__html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fonts} body{margin:0;background:#fff} *{box-sizing:border-box}</style></head><body>${body}</body></html>`;
  return window.__html.length;
};
'ser ok'
