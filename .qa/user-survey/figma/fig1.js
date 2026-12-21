const D = __SLIM__;
const avail = await figma.listAvailableFontsAsync();
const kr = avail.filter(f => f.fontName.family === 'Noto Sans KR').map(f => f.fontName.style);
const W = { 500: 'Medium', 600: kr.includes('SemiBold') ? 'SemiBold' : (kr.includes('Semi Bold') ? 'Semi Bold' : 'Bold'), 700: 'Bold' };
for (const s of new Set(Object.values(W))) await figma.loadFontAsync({ family: 'Noto Sans KR', style: s });
const rgb = h => ({ r: parseInt(h.slice(1,3),16)/255, g: parseInt(h.slice(3,5),16)/255, b: parseInt(h.slice(5,7),16)/255 });
const solid = h => [{ type: 'SOLID', color: rgb(h) }];
function txt(parent, [s,x,y,w,h,fs,fw,lh,ls,c,al,fixed], name) {
  const t = figma.createText();
  t.fontName = { family: 'Noto Sans KR', style: W[fw] };
  t.characters = s; t.fontSize = fs;
  t.lineHeight = { unit: 'PIXELS', value: lh }; t.letterSpacing = { unit: 'PIXELS', value: ls };
  t.fills = solid(c);
  t.textAlignHorizontal = al === 'R' ? 'RIGHT' : al === 'C' ? 'CENTER' : 'LEFT';
  parent.appendChild(t);
  if (fixed) { t.textAutoResize = 'HEIGHT'; t.resize(w, h); } else t.textAutoResize = 'WIDTH_AND_HEIGHT';
  t.x = x; t.y = y; if (name) t.name = name;
  return t;
}
function rect(parent, [x,y,w,h,c], name) { const r = figma.createRectangle(); parent.appendChild(r); r.resize(w,h); r.x=x; r.y=y; r.fills=solid(c); r.name=name||'Bar'; return r; }

const page = figma.createPage(); page.name = 'User Survey Refinement';
await figma.setCurrentPageAsync(page);
const sec = figma.createSection(); sec.name = 'User Survey — Components'; sec.x = 0; sec.y = 2700;
const ids = { page: page.id, section: sec.id };

// Groups
const names = ['01 상품 탐색', '02 구매 과정'];
const groups = D.G.map((g, gi) => {
  const c = figma.createComponent(); sec.appendChild(c);
  c.name = `User Survey / Group ${names[gi]}`; c.resize(g.w, g.h); c.fills = []; c.clipsContent = false;
  c.x = 100 + gi * 900; c.y = 100;
  const line = figma.createRectangle(); c.appendChild(line); line.resize(g.w, 1); line.x = 0; line.y = 0; line.fills = solid('#E3E3E3'); line.name = 'Group Divider (border-top)';
  for (const p of g.P) {
    if (typeof p[0] === 'number') rect(c, p, p[4] === '#EEEEEE' ? 'Gridline' : p[4] === '#BDBDBD' ? 'Baseline' : 'Bar');
    else txt(c, p);
  }
  c.description = `A+R2 Content Peek (FINAL 2026-12-16). Focus unit = whole group (label + both charts). Active opacity 100%, Inactive 30% (instance opacity), transition 360ms. Measured from web 1920×1080 (/proto/user-survey/refinement?opt=apr2&peek=96). Only printed values are data; other vertical bar heights = original geometry. Inactive 30% fails WCAG AA (approved, recorded).`;
  return c;
});
ids.groups = groups.map(g => g.id);

// Left head (sticky, 800×1080, content centred) — left box x 160 at 1920
const lh = figma.createComponent(); sec.appendChild(lh); lh.name = 'User Survey / Left Head (Sticky)'; lh.resize(800, 1080); lh.fills = solid('#FFFFFF'); lh.x = 100; lh.y = 600;
txt(lh, ['04', 550.1, 412.4, 28.3, 28.8, 24, 700, 28.8, 0, '#111111', 'L', 0], 'Index Number');
txt(lh, ['User Survey', 601.4, 412.4, 142.6, 28.8, 24, 700, 28.8, 0, '#0058A3', 'L', 0], 'Index Title');
txt(lh, ['설문조사를 통해 불필요한\u2028뎁스, 복잡한 인터페이스의\u2028문제점을 파악했어요.', 240, 496, 504, 171.6, 44, 700, 57.2, -1.32, '#111111', 'R', 1], 'Heading');
lh.description = 'Left column = 100svh sticky box, content centred (Index + Heading, right-aligned, ends at axis − 56). Heading top = alignment line H (496 at 1080): each stage’s group label top lands on it. Line breaks = web keep-all breaks (U+2028).';
ids.leftHead = lh.id;

// Reading column (body → group 01 → group 02 with Figma reference gap 94 → footnote)
const GAP = 94;
const col = figma.createComponent(); sec.appendChild(col); col.name = 'User Survey / Reading Column (ref gap 94)'; col.fills = []; col.x = 1100; col.y = 600;
const g1y = 98.7, g2y = g1y + D.G[0].h + GAP, fy = g2y + D.G[1].h + 47.5;
col.resize(772, fy + 36);
txt(col, ['IKEA App을 한번이라도 사용한 적이 있는 사용자 31명을 대상으로 설문 조사를 진행한 결과,\u2028상품 탐색 과정과 구매 과정 모두 기능을 사용하는데에 있어 불편함을 겪고 있음을 알 수 있었습니다.', 0, 0, 760, 51.2, 16, 500, 25.6, -0.4992, '#333333', 'L', 1], 'Body');
const i1 = groups[0].createInstance(); col.appendChild(i1); i1.x = 0; i1.y = g1y; i1.name = 'Group 01 (Stage 01)';
const i2 = groups[1].createInstance(); col.appendChild(i2); i2.x = 0; i2.y = g2y; i2.name = 'Group 02 (Stage 02)';
txt(col, ['세로 그래프: 원본에 표기된 수치(35%, 45%)만 표시, 나머지 막대 높이는 원본 그래프 기준. 세로축 단위는 원본에 표기 없음. 가로 그래프: 0–50% 동일\u2028척도.', 0, fy, 760, 36, 12, 500, 18, -0.12, '#767676', 'L', 1], 'Footnote');
col.description = `Right column (starts at axis + 28 = x 988 at 1920). Group 02 gap = 94px (Figma reference value, user decision 2026-12-16). Web computes the gap per viewport for Content Peek 96px (1920×1080: 203; 1440×900: 86; 1536×730: 32 min + 23px reading scroll) until the post-Figma sync. Footnote after group 02.`;
ids.column = col.id; ids.g2y = g2y; ids.colH = fy + 36;

// Complete (long-form reference, not sticky)
const move = g2y - g1y; // Stage 01 → 02 scroll distance (group 02 label onto H)
const H = Math.ceil(move + 1080);
const comp = figma.createComponent(); sec.appendChild(comp); comp.name = 'User Survey / Complete — A+R2 Content Peek (1920, ref gap 94)'; comp.resize(1920, H); comp.fills = solid('#FFFFFF'); comp.x = 2100; comp.y = 600; comp.clipsContent = true;
const cl = lh.createInstance(); comp.appendChild(cl); cl.x = 160; cl.y = 0;
const cc = col.createInstance(); comp.appendChild(cc); cc.x = 988; cc.y = 376.3;
comp.description = `Section 1920 × ${H} (stage move ${move.toFixed(1)}px + 1 viewport so the left head stays stuck at Stage 02). Stage 01 = section top; Stage 02 = group 02 label on the Heading top (H 496). Spec: independent gesture 1200ms Sine, focus switch at 25% of the move, opacity 360ms, 100%/30%, low viewports: short reading scroll before the peek, footnote + Reduced Motion policy kept.`;
ids.complete = comp.id; ids.move = move; ids.H = H;
sec.resizeWithoutConstraints(4200, 600 + H + 100);
return ids;
