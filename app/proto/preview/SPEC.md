# Section 06 · Preview — common spec (all parts)

Applies to every Preview part: Main home, Category, PLP, PDP and Payment. New parts follow it from the start.
Recorded 2026-12-18 at the user's request, so these fixes are not repeated part by part.

## P0 · Baseline = Main home FINAL (confirmed by the user 2026-12-18)
- Main home = A+ Live Demo + Sticky Context (`/proto/preview/refinement?opt=ap&fx=demo&ly=rail`).
- Its design and interaction are the common baseline for every later part: one sticky Live Device on the right, all
  notes of the part in the sticky rail on the left (active 100% / others 30%), lines from the callout engine
  (`refinement/useRailCallouts.ts`), and a Live Demo that starts on `pvp:land`.

## P1 · BNB (tab bar) = Cover icon-only
- The design is the same as the confirmed Cover tab bar (`hybrid.css` `.hy-cover .ika-tab`).
- Titles under the icons are removed visually. Each title stays as the button's accessible name, visually hidden.
- The icon is centred in the 52px tab.
- Implementation: `.pv .ika-tab` rules in `refinement/preview.css`. They are scoped to `.pv`, so every Preview part gets
  them without a per-part rule. The shared app CSS (`_app/app.css`) stays untouched for Prototype 01.
- Active state follows the app page shown (user, 2026-12-18): Main home → 홈, Category → 카테고리, and so on for every
  later part. The active icon is #0088FF (`--ika-accent`, original Category BNB 60:117), the others #0D0D0D; the
  selection pill sits under the active tab. Set it with `<TabBar tab=…>`; the icons are recoloured by an SVG mask
  in `preview.css` (`aria-current="page"`).
- A part-to-part handoff (the previous device taps the next tab) moves the pill AND `aria-current` together, and
  restores both when the visitor goes back.

## P1b · Main home top bar (GNB) = the redesigned To-Be GNB (2026-12-18)
- Source: Figma 54:2038 inside "home design(preview)" 54:2024. Do not use the As-Is top bar of the shared app.
- Bar 48 tall. Logo 80×32.4 at left 16. Camera + cart sit in one capsule 88×44 (px 8, gap 8, icons 32), right
  edge 16, radius 296, fill #f7f7f7 (Figma glass fill on the white bar), shadow 0 8 40 #0000001f.
- Implementation: `.pv .ika-gnb*` in `refinement/preview.css`; the shared app CSS is untouched. The BNB rules (P1) are
  separate and unchanged.

## P2 · Stage navigation = one gesture, one stage, 1200ms Sine
- Every stage of a part is reached with one new, independent scroll gesture. The gesture moves to the next or the
  previous stage.
- The drive is 1200ms Sine in-out, the same rule as the other sections (Insight `useStageDrive`) and the
  section-transition rule.
- Hook: `usePreviewStage(track, N, 1200, onStage, stops?)`.
  - `stops` gives the absolute scrollY of each stage, for stages of unequal length.
  - Main home A+ (rail): stage 0 = the part head (section top). Stage k+1 = step k (rail track top + k·L + 2).
- Gesture rules (unchanged from Insight):
  - A gesture starts after a 160ms wheel pause.
  - Inertia is swallowed for up to 3s. Tainted gestures are held.
  - Input against the drive, or a scrollbar scroll, cancels it.
  - Inner scrollers (the live device) are ignored.
  - At the section edges, scrolling is native.
  - Keys: ArrowDown/PageDown/Space and the reverse keys.
  - Off under Reduced Motion and at ≤ 900px (static fallback).
- Sync with the part's own motion:
  - The step switches at the drive START (`onStage`). The part's timeline runs inside the drive.
  - A+ rail timeline: old line fade 180ms. Device scroll and line drawing run together (760ms Sine) and land
    together. The dot settles 160ms. The demo starts on the engine's `pvp:land` event.
  - While the rail is not yet stuck (part head → step 01), the timeline holds and begins when the rail sticks.
- Callouts follow `refinement/useRailCallouts.ts`:
  - Exact layout-offset targets: a carousel points at its snap slot, a deck at the cards' rest position.
  - A viewport-fixed SVG, drawn only while the rail is stuck.
  - The same clock as the device tween.
  - `below` routing so a line never strikes through text.

## P3 · Part head ↔ first step = one 1200ms transition (confirmed 2026-12-18)
- Total = the stage drive itself (1200ms Sine). The previous version took ~1920ms: drive, then line.
- Forward (head → step 01). Everything runs on the drive clock (`data-auto-run` t0 / dur):
  - The device tween runs t0 → t0+dur (Sine).
  - The line draws from 0.35·dur to dur on the same Sine curve. At 0.35·dur the note has just entered the viewport.
  - At the scroll end, the line, the sliding rail and the device land together.
  - The dot settles. `pvp:land` fires and the demo starts at once.
- Reverse (step 01 → head): the line retracts into its note over the first 0.4·dur while the rail slides back down.
- Accuracy while the note moves:
  - Lines are drawn while the rail is stuck or a drive runs.
  - The drive calls the engine right after every `scrollTo` (`usePreviewStage` `onDrive`), so both line ends are
    measured after the scroll of that frame. There is no one-frame lag and no shake.
  - A manual or scrollbar scroll into the rail still holds the step timeline until the rail sticks.
- Step ↔ step is unchanged: the step switches at the drive start, the device and line land at 760ms, then the demo
  runs. The page drive keeps running, unseen, behind the sticky rail and device.
- Every later part with an intro uses the same rule.

## P4 · Engine notes for later parts (learned on Category, 2026-12-18)
- `useRailCallouts(root, rail, act, beats, s, { targets, devOf })`: a part passes its own target table. `devOf` picks
  the device per note when a part shows more than one device (the line uses that device's live rect and scale).
  Main home passes nothing and is unchanged.
- Targets inside moving content (wheels, pagers, carousels) point at a layout-stable slot element. The slot sits
  OUTSIDE any transformed track, because offsets ignore transforms. A slot inside a sliding pane would point one pane
  to the side.
- Dark app screens: scrollers get an opaque `--ika-bg` background (a transparent composited scroller can show
  Chrome's default white at its edge while tiles rasterize). The #111 line gets a 1px light halo (`.pvc .pvp-lines g`), otherwise it vanishes over the screen.
- A scroller must not get padding larger than its own height: the box grows and the scroll-snap line moves.
  Use spacer blocks instead.

## P5 · Direct manipulation inside the Live Device (fixed on Category, 2026-12-18)
- Hand-over: any direct input in a device (wheel, pointer, touch, keys) stops the running demo tweens at once and
  announces it (`ikc:user` Category / `pv:user` PLP). The part's Live Demo pauses; after 3000 ms without input it
  resumes with a Sine move back to the step's start state FROM where the visitor left the app (no jump), then the
  demo from its start. A card open/close tween is left to finish (no half card).
- Wheel on a stepped list (a picker wheel, a horizontal carousel): one card per notch with the demo's Sine (420 ms);
  the first step starts on the first ≥ 24 px of a gesture, each further 100 px adds one; input during a move
  retargets from the current position (ease-out). A vertical wheel over a horizontal list browses it. Touch and a
  sideways trackpad keep native scroll + snap.
- Snap-off flags use an owner token: only the latest tween may clear `data-free` (a replaced tween's late `.then`
  re-enabled mandatory snap mid-tween → a 152 px jump per frame).
- Wheel input over the device is consumed (prevented), so the page stage drive treats it as taken: input over the
  device never moves a portfolio stage, and a gesture that began there never drives one.

## P6 · Part → part connection (Category → PLP, exploration 2026-12-18)
- The previous part's last stage = the next part's stage 0; the move is one 1200 ms drive; the next part opens with
  its intro stage (the confirmed Category rule).
- At the drive start the previous device performs the real navigation (Category: 침대/매트리스 opens, 「침대」 is
  tapped; it dispatches `pv:handoff` on the previous section). Going back restores it.
- Drill-down into a child page (Category → PLP) = **push**, confirmed by the user 2026-12-19: the arriving device shows
  a platform push. The new page slides in over the previous screen, scroll-linked to the same drive from 35 % (no extra
  time), reverse runs it back. A sibling switch (Main home → Category, a BNB tab) has no push.
- The previous screen under the push is a live, inert instance of the previous part's app in the hand-off end state
  (2026-12-19; it replaced a PNG capture, so it never goes stale). Its bezel and scale are removed, and it is hidden
  once the push is complete. Measured against the real Category device after its hand-off: 0.12 % of pixels differ,
  all of them the callout line.

## P7 · Inner page scroll of a part's app (PLP, 2026-12-19)
- A list page scrolls vertically inside the device, natively. The bottom space is the shared scroller's 120 px, so the
  last content can be scrolled clear of the floating tab bar. Only real content scrolls: nothing is invented to make
  the page longer.
- Callout slots and guide layers sit inside the page scroller but outside the horizontal lists. Lines and guides then
  move with the vertical scroll and ignore the lists' scrollLeft. Targets are scroll-relative (not `fixed`), so a line
  whose target leaves the visible content after arrival is hidden.
- Visible content (2026-12-19, `viewOf` in `useRailCallouts.ts`): bottom = the highest floating chrome box (the tab
  bar box `.ika-bottom`, or a part's own floating bar marked `data-float`) − 16, measured. It replaced the fixed
  844 − 110 − 8 = 726, which still assumed the pre-To-Be tab bar box at 742; now 748 (PDP: buy bar 719 → 703). Top
  stays the fixed 112. Main home / Category / PLP: rest dots unchanged (measured); only in transit, a line whose UI
  is still below the visible content holds at 748 instead of 726 (Main home steps 03–06).
- Exception P7a (PDP, 2026-12-19), opt-in per target in the engine:
  - `pin`: while the demo itself scrolls the page (`.ika[data-demo]`), a target that leaves the visible content
    holds at the visible edge and dims to 30 % over 48 px, instead of vanishing. A visitor's own scroll (hand-over)
    keeps the rule above (hidden).
  - `by`: while the demo runs, an alternative point per guide value (`data-g`); otherwise the note's own point. A change of point glides 420 ms Sine from where the head
    is. PDP 15 follows the order its demo walks: main info (o1) → 제품 설명 (o2) → 상품평 (o3) → accessory card (o4),
    each at x 8 left of the group heading, so the line never crosses text.
- The step entry (engine tween) and the demo's way home after a hand-over return the page to the top with Sine. A
  vertical wheel on the fixed chrome (top bar, tab bar) is consumed. The page itself has `overscroll-behavior:
  contain`, so the stage drive treats it as an inner scroll.

## P5b · Picker wheel with an open card (Category, 2026-12-19)
- A wheel gesture on an open card closes it (420 ms, centre kept on the line), then moves one item in the wheel's
  direction (420 ms Sine). One gesture = one move; the rest of the gesture is swallowed. A closed wheel keeps native
  scroll + snap. The cause was mandatory snap with the open card as the only nearby stop: the list moved +100 px, then
  snapped back.

## P1c · BNB position = Figma To-Be tab bar (approved by the user 2026-12-19)
- Every Preview part (Main home, Category, PLP, PDP, Payment): pill 302×56 and search 56 at y 776–832, 12 from the
  sides, gap 8 (Figma 54:2262; the same position on the Category 60:117, PLP 60:193 and PDP 61:1343 mockups).
- It is the default `.pv` rule in `refinement/preview.css` (P1c block). The `?bnb` switch is removed. The Cover and
  Showcase keep their own bar. The icon-only design (P1) and the active-icon rule are unchanged.
- Measured identical in Main home / Category / PLP / PDP at 1920×1080, 1440×900 and 1536×730. PLP row-2 names now sit
  3 px above the pill (they were 15 px under it).

## P8 · Part intro body (Stage 01) = composition decided per part (user, 2026-12-19)
- No forced common structure: each part chooses its own composition. Constant across parts: portfolio typography
  roles, right alignment, 520 px measure, gaze flow, no change of meaning, no added words.
- The user fine-tunes in Figma, so type and spacing are tokens in one place: `.pva-head` (`--pv-in-*`, `--pv-lead-*`,
  `--pv-tx-*`, `--pv-key-*`, `--pv-close-c`) in `refinement/preview.css`.
- ADOPTED by the user 2026-12-19 = v2 "Key Echo" (the user tunes the detail in Figma later), `PartBody ph="key"`,
  data `intro2` in `preview-data.ts`:
  - lead = a conclusion moved first (Category only), 18/600 ink;
  - text = meaning-unit paragraphs, 16/500/1.6 #666;
  - key = the original's own phrase that answers the quote, ink 600 inside the text;
  - close = a result paragraph that ends the narrative (PLP), ink, same size as text.
  - Category = conclusion first + keys. PLP = original order + close paragraph in ink. PDP = lead + 2 text paragraphs
    with keys (recommended copy A).
- Comparisons: `?ph=lead` (v1 Lead + Detail), `?ph=orig` (verbatim body). Main home (FINAL) is unchanged unless the
  user approves.
- User Figma edit 2026-12-21 (Part Head Body, 100:708 / 740 / 764 / 804): same words, no ink keys (`keys: []`), line
  height 1.5, hand-set line breaks (`\n` in `intro2`, class `pv-p--br`, `white-space: pre-line`), a blank line between
  paragraphs (`--pv-in-gap` 24). A hand-broken body is sized by its lines and may reach up to 48 px left of the column
  (right edge fixed) so the lines stay whole at 1920; narrower columns wrap them. Main home body unchanged (520 px).
- Part Head alignment: the web keeps its right-aligned desktop head (user 2026-12-21); the Figma head is left-aligned and
  is not a reference for alignment.

## P9 · Product Detail Page (FINAL, user 2026-12-19)
- Code: `pdp/{PdpApp.tsx, VariantPDP.tsx, pdp.css}`; data `PDP` in `preview-data.ts`; assets `public/preview/pdp`,
  cut from Figma 61:1606 / 61:1343 (`.qa/preview/pdp/cut.js`).
- Confirmed by the user: five stages (one annotation per stage, 15–19), Guide demo (app use + one structure guide at
  a time inside the app, never over the chrome), PLP → PDP push, annotation order 15–19. Layout / stage exploration is
  closed. URL: `/proto/preview/refinement?opt=pdp` (`&grp=pair`, `&ddm=use` still readable, not in the panel).
- Quote + body = NEW wording (the Figma 61:448 / 61:449 text repeats the PLP's): `PDP_COPY` a | b | c in
  `preview-data.ts`, `&pq=a|b|c|orig`, default a (recommended). Built only from what annotations 15–19 state.
- Product info stays as the Figma original (user): title IDANÄS, image / bullets / price / description SLATTUM — not
  to be reconciled. Description = the original's own 3 rows (`DESC_ROWS`), half star = `public/preview/pdp/star-half.svg`.
- Built on P0–P8 from the start: rail, one Live Device, 1200 ms Sine per gesture, the line lands with the device, the
  demo starts on `pvp:land`, intro stage, BNB 카테고리 at the To-Be position, hand-over then resume after 3 s, inner
  page scroll (P7).
- PLP → PDP = tap on the SLATTUM card + push on one drive (`pv:handoff` from `plp/VariantPLP.tsx`), the P6 rule.
- FINAL (user 2026-12-19): Five-stage + Guide; quote + body = copy A (`pq=a`, the default); product info = the
  Figma original. Stage 01 paragraphing, typography and hierarchy: the user edits them in Figma (no more exploration
  here; the tokens are the P8 `.pva-head` variables).
- PDP → Payment (Payment exploration): on `pv:handoff` from `pay/VariantPAY.tsx` the PDP demo stops, the page holds at
  the 19 home (the accessory card) and the fixed 구매하기 is tapped; going back resumes the demo. Without a Payment
  part after it nothing changes.

## P10 · Payment Page (FINAL, user 2026-12-19)
- Source (corrected by the user 2026-12-19) = Figma frame **69:744 "Payment design(preview)"** (390 × 1169, live
  layers). 69:556 "Payment design" / phone 62:79 is the same page clipped at 844 (content below 734 hidden under the
  fixed bottom) and is not used. Section 7 shows 69:744 as the crop 69:865 under the phone (page y 408–1169).
- Code: `pay/{PayApp.tsx, VariantPAY.tsx, pay.css}`; data `PAY` in `preview-data.ts`; assets from the frame in
  `public/preview/pay` (product.png, ic-minus.svg, ic-plus.svg, divider.svg). URL:
  `/proto/preview/refinement?opt=pay` (`&qgrp=pair`, `&qdm=use|flow` comparison only).
- FINAL (user 2026-12-19): Five-stage + Guide. Decided by the user: no BNB (the original has no tab bar; this overrides the P1c line that
  lists Payment), 1200 ms Sine, annotation 23 / 24 targets read from the original: 20 수령인 field (456), 21 the form at
  연락처 (515), 22 상세 주소 (679), 23 주문 요약 amounts (978), 24 IKEA Family row (1082, fixed bottom).
- The page scrolls inside the screen (P7): 1169 long, max 325. Steps 20–22 at scroll 0, 23–24 at the page end.
- Quantity (approved): 제품 = ₩139,900 × n; 배송 서비스 ₩40,000, 부가세 ₩13,910 and the Family discount ₩11,000 stay
  at their n = 1 values (no rule in the original; assumption, one constant `PRICE` in PayApp.tsx). 비대면 배송 서비스 =
  a real check box. Quantity and amounts are a simple simulation and are never presented as IKEA's shipping, VAT or
  discount policy.
- 배송 방법 (user 2026-12-19): a demo-only option list opened by 배송 방법 선택 — the original's 택배 배송 (tag 원본)
  plus 일반 배송 / 희망일 배송 (tag 시연), headed "시연용 선택지 · 실제 배송 옵션과 무관해요". Picking a demo option
  changes only the shown value (toast: 금액은 바뀌지 않아요); no fee, no rule. The popover opens above the value box
  (below it would leave the screen at page scroll 0); Esc / outside tap close it; arrow keys move between options.
  출고 예정일 keeps the original's single value.
- Simulation only: inputs stay in the device, nothing is sent or stored, 결제 shows a toast and never pays; the demo
  never types and never clicks.

## P11 · Integrated Preview section (approved by the user 2026-12-19)
- URL: `/proto/preview` (`page.tsx` + `PreviewClient.tsx`). The five confirmed parts in app order, 24 annotations:
  Main home 01–08 (A+ demo + Sticky Context) → Category 09–11 (tab · slide · intro) → PLP 12–14 (rail · guide · push)
  → PDP 15–19 (five · guide · copy A) → Payment 20–24 (five · guide, no BNB). No Cover, no Rail of P01, no comparison
  panel or review labels. `/proto/preview/refinement` stays for design comparison and regression QA only.
- One stage track: each part's last stage hands over to the next part's head with one 1200 ms drive (P6 push);
  going back restores the previous part (its demo resumes at its step position).
- Only the part on screen runs: the callout engine's frame loop runs while its section is within one viewport of the
  screen (IntersectionObserver); off screen the section gets `data-off`, which pauses its CSS animations.
- Stage hook (`usePreviewStage`): with `stops`, a stage starts 3 px before its stop (stops are `ceil(top + k·L) + 2`,
  the parts show `floor((y − top) / L)`); this keeps the hook and the shown stage in step when the visitor scrolls back
  into a track from below (before: Payment 24 → 22 skipped 23).
- Reduced Motion: Main home uses the static fallback; the other parts keep the rail layout with a per-step static
  state (no drive, no demo, no animation). The callout engine (`useRailCallouts`) honours it too (2026-12-21): device
  scroll, line, dot and guide end state are set at once on a step change (before: a 760 ms tween and line draw ran).
  The note ink fade (opacity 30 % → 100 %, 360 ms) stays under Reduced Motion: no movement (user 2026-12-21).
- ≤ 900 px (user 2026-12-19): every part is static (`usePreviewStill`): no stage drive, no auto demo, no line or dot, no
  push, no guide and no device scroll per step. Category–Payment are laid out as one column like Main home's
  StaticPreview (head → live device → all notes at full ink; preview.css `.pvp[data-flat]`). The apps stay directly
  usable. The Main home ideas marquee is stopped there too (user 2026-12-19; desktop marquee unchanged).
- Guide and direct manipulation (user 2026-12-19): the first direct input in a device (`pv:user` / `ikc:user`) clears
  the guide (`data-g`: dim, outlines, order marks; CSS fades 260–360 ms); the resumed pass sets it again at its own beat
  (3 s after the last input + the way home).
- Native re-entry from below a part's last stop stops at that stop (usePreviewStage), so a wheel step never passes it.

## P12 · App UI font = Pretendard (user 2026-12-19)
- Every Live Device app UI in the portfolio (Cover, Showcase, Preview) uses Pretendard (Regular / Medium / SemiBold /
  Bold), the font of every Figma To-Be app frame. Portfolio text (index, titles, body, notes) stays Noto Sans KR.
- Files: `_app/fonts/*.woff2` (converted from the OTFs without subsetting; glyph tables byte-identical; 6.32 → 3.23
  MB; licence and sizes in `_app/fonts/NOTICE.md`), `_app/fonts.ts` (`next/font/local`, `--font-app`, swap, no
  preload), loaded once by `app/proto/layout.tsx`; `.ika` sets `--ika-font` in `_app/app.css`.
- App type is Figma's: sizes, weights and tracking were reset from the Noto-compensated values to the Figma values
  (PLP 28:970, PDP 28:717, Category 14:435 / 14:538, Payment 69:744). Main home (54:2024; shared with the Cover):
  section titles tracking 0, list rows and prices at 120 %, carousel padding 16 (cards and rows at x 16), in
  `_app/app.css` for every device. Kept as approved: Main home's vertical module spacing and the carousel dot row
  (FINAL web layout; text up to 19 px lower than the frame further down the page).

## P13 · Visible content top = measured (final integration, 2026-12-19)
- `useRailCallouts.ts` `viewOf`: top = max(104, bottom of the screen's top chrome `.ika-top` / `[data-top]`) + 8.
  Main home / PLP / PDP / Payment: 112 (unchanged). Category: 148 (its dark top chrome ends at 140; the old fixed 112
  lay inside it).
- PDP: the demo's way home is measured with the engine's own rule (marker offsetTop − 104, clamped) instead of a fixed
  table; the 18 / 19 value was 1109 vs the engine's 1134, which moved the page 25 px after a hand-over.

## P14 · 8-section portfolio (user 2026-12-19)
- URL `/proto/portfolio` (`app/proto/portfolio/page.tsx`): `ShowcaseClient desk ur us ins` (Cover → Showcase → Overview
  → Desk Research → User Research → User Survey → Insight, each with its approved drives) + `PreviewClient`. No QA or
  comparison UI. Single-section and comparison routes stay for regression.
- Insight → Preview = `useAutoPreview` (copy of useAutoInsight, 1200 ms Sine): a new downward gesture at Insight Stage 04
  rest drives to the Preview top; the Preview stage hooks treat it as an earlier drive (`[data-pvh]`). `?at=pv` jumps to
  Preview.
- The page does not import the User Survey comparison CSS (it shares class names with the locked User Survey).

## P15 · Detail round after the integration (user 2026-12-19)
- Category order: 09 product wheel (제품 tab) → 10 product-tab images (was 11) → 11 room cards (공간별 쇼핑 tab, was 10).
  Notes keep their ids / text / targets / demos; only place and number moved (preview-data CATEGORY, ROOM_STEP = 2).
- Category → PLP: the hand-off now starts on the 공간별 쇼핑 tab: 제품 tab tap + 420 ms slide (data-quick, visible while
  the device is on screen), then 침대/매트리스 opens and 「침대」 is tapped after the device has left; the PLP device
  arrives in that state (CategoryFrom). Same 1200 ms drive, no extra stage.
  Retimed 2026-12-21 (APPROVED by the user 2026-12-21) so the open and the tap happen while the card is on screen: slide 320 ms
  (was 420), expand 340 ms (was 420), 「침대」 press after 60 ms (was 150). The card is fully open at ~496 ms of the
  drive at 1920 (was 741 ms, when the device was 43 % visible). Drive length, easing and stage count unchanged.
- Part heads: Title (quote) → Sub Title (`.pv-p--lead`, the PDP intro rule) → Body for all 5 parts. Sub Title = the
  part's concluding sentence from its own copy (Main home, PLP, Payment: the back-pointing connective dropped; Category
  and PDP unchanged). Main home uses it in the A+ rail and StaticPreview (`PartHead keyed`); A / B / C keep the
  verbatim body.
- PDP 15 order markers 3 · 4: after the end of their heading row at marker 2's 13 px gap (3 after 「(53)」, 4 after the
  accessory card title), clear of the chevron.
- Payment 22: 주소 검색 → 수량 → device scrolls to 192 → the visible 배송 방법 선택 is tapped → demo menu opens above it
  (no keyboard focus moved into the device) → closes → back to the top. The menu closes when 22 is left.

## P16 · Pre-deploy round (user 2026-12-21: design, interaction and Figma sync are final)
- Final design = Figma `1cyTMbTVQECCp5zbINgGSu`:
  - Live Device text is Pretendard: 685 texts, 122 SemiBold runs.
  - Portfolio text is Noto Sans KR.
  - Main home 102:289 reads 「놀이텐트」.
  - Part Head bodies use the user's paragraph breaks. Part Head stays right-aligned on the web.
- Pretendard = full-glyph WOFF2, 4 weights (400/500/600/700). No subsetting (user decision 2026-12-21).
- Root `/` renders the portfolio directly (no redirect) through the same modules as /proto/portfolio: ProtoLayout plus
  the portfolio page. /proto/* routes stay for development and regression and are `noindex`.
- Site metadata (app/layout.tsx):
  - Title 「IKEA — UX/UI Redesign Portfolio」.
  - Korean description saying it is a personal portfolio and not an IKEA service.
  - Open Graph + Twitter card, lang ko.
  - OG image = the Cover at rest (1600×840, app/opengraph-image.png).
  - Icon = app/icon.svg + app/apple-icon.png, from the Cover tokens (yellow #ffdb00, route-line blue #0058a3,
    route-line shape). It is a proposal pending user review.
  - No metadataBase or canonical until the deploy domain is decided.
- Performance kept:
  - OffscreenPause (app/proto/portfolio) pauses Cover hy-breathe / ika-marquee and Insight isf-float off screen.
  - No route loads Geist (starter page removed).
- Overview first-entry long frame (~230–280 ms, fresh browser profile only):
  - Cause: GPU shader compilation (Dawn/D3D11 FXC) of the radial-gradient light and Light Reveal mask pipelines.
  - Re-entry and later visits in the same browser: no frame over 50 ms.
  - Warm-up experiments cut it only partly (to ~170–210 ms) and need a visible paint, so they were not applied.
  - Design and timing unchanged. Details: latest-result.md (2026-12-21).

## P17 · Deploy-ready final round (user 2026-12-21)
- Overview first-entry delay: FINAL as a Known Limitation.
  - No more optimisation experiments.
  - Pendant Lighting, Light Reveal, 88px width, 85% travel end and 1200ms Sine stay.
  - Re-measure on the real deploy (fresh browser profile, first entry vs re-entry).
- Favicon: icon.svg design is FINAL.
  - app/favicon.ico is generated from the same SVG: ICO with 16/32/48 PNG frames, 1,474 B.
  - Generated with the sharp copy already in node_modules (Next dependency). No new package.
  - Head: 1 × favicon.ico (48x48), 1 × icon.svg (any), 1 × apple-touch-icon (180). No `icons` field in metadata, so
    file-based icons are the only source (no duplicates).
- OG image: FINAL = the Cover capture, 1600×840. No new design.
- Title, description and the "not an IKEA service" wording are kept.
- metadataBase and canonical are still unset (domain undecided).
- README.md: the project README replaces the Next starter. It is Korean, with section names in English.

## P18 · Production deploy (user-approved 2026-12-21)
- Repository: https://github.com/winter-creator/ikea-portfolio. Branch `main`, tracking `origin/main`. The repo is public.
- Hosting:
  - Vercel Production, connected through the Vercel dashboard GitHub import (user's choice; no Vercel CLI).
  - Every push to `main` deploys to Production.
  - No environment variables. Build command `npm run build`.
- Production URL = https://ikea-portfolio.vercel.app (the Vercel default domain, approved by the user). It is not a
  per-deployment URL.
- app/site.ts holds SITE_TITLE, SITE_DESCRIPTION and SITE_URL.
  - The root layout sets `metadataBase` = SITE_URL, `alternates.canonical` = "/" and `openGraph.url` = "/".
  - OG and Twitter image URLs are absolute on the production domain. No localhost remains.
- /proto/*:
  - Same title and description as "/". Each dev page keeps its own label prefix, as "<label> | IKEA — UX/UI Redesign Portfolio".
  - Still noindex.
- globals.css: the --font-sans / --font-mono lines were removed. They pointed at Geist variables that are not defined,
  and nothing uses them.
- Production QA (final-qa2 on the deployed root) matches the local production run, except for JS chunk paths.
- Overview first entry on production: 274 / 277 ms (fresh profile). It stays a Known Limitation. Re-entry: 0 frames over 50 ms.
- Post-deploy fix (user 2026-12-21): the PDP buy-bar cart button now uses the Figma 54:890 values (#f7f7f7, radius 296,
  0 8 40 #0000001f) and the Figma vector icon. The old PNG had an opaque #f0f0f0 square. Commit 8c6acbd.
- Figma sync of that fix (user-approved 2026-12-21). Design Refinement 1cyTMbTVQECCp5zbINgGSu, page 95:646:
  - Changed: the cart buttons 102:2800 / 102:3330 / 102:3863 (PDP states 15 · 순서 칩 1 / 3 / 4).
  - Button: 44×44, radius 296, fill #F7F7F7, drop shadow 0 8 40 #0000001F. The old background blur was removed.
  - Icon: the PNG frames 102:2801 / 102:3331 / 102:3864 were replaced by the original vector icon 130:774 / 130:776 /
    130:778 ("Icon / Cart Like": 28 frame at 8,8, centred in the button grid, black 2px stroke, no fill).
  - Unchanged: CTA, bars, page structure. The original To-Be file was not touched.
  - Not changed: the hidden opacity-0 PDP layer under the Payment push (102:4169) has no icon and is not visible.

## P19 · Section 09 Closing FINAL + 9-section integration (user 2026-12-23)
- Design (final, no more exploration): R5-D+ Premium Hybrid = R5-D paper (thermal stock, fibre, cross-bow, curl, torn
  edge, perforation, editorial grid, Noto Sans KR) + R3-5 plain print slot (ink bar 664×14 at 1920, slit, cast shadow),
  white background, printed top → bottom: logo, value 2, value 1, then "Thank you for your time." No project name, no
  period, no amount (removed earlier, not re-added).
- Timing: B Balanced 2800ms (feedTiming.ts TIMINGS b, unchanged): delay 120, F1 300 / H1 100, F2 180 / H2 100,
  F3 180 / H3 740, F4 400 / H4 220, F5 300 / S 160; easing per segment cubic-bezier(0.35, 0, 0.35, 1); one paper
  transform, stops --k1…--k4 measured from the layout.
- Payment 24 → Closing: useAutoClosing (section rule): one new downward gesture at annotation 24 rest, 1200ms Sine,
  distance-scaled (min 240ms); the Payment stage drive is an earlier drive (its inertia is held); upward input cancels;
  reverse = native scroll, the Payment hook stops at 24. The print starts at arrival (`cl:land` or ≥ 98% in view
  with no drive running), finishes without input, holds the final frame, never replays; off screen it pauses.
- Reduced Motion / ≤ 900px: final frame, no drive, no animation.
- Code: app/proto/closing/ClosingSection.tsx (final section, no review UI, `?at=cl` jump), closing-final.css (the
  only Closing CSS on "/" and /proto/portfolio), useArrive.ts (shared), useAutoClosing.ts, R5.tsx, feedTiming.ts
  (feedCss(["b"])). /proto/closing keeps R1–R5 + timings + review UI; it loads closing-final.css first, then its own CSS.
- Fix found in integration QA: below ~633px of viewport height the 620px section floor kept the section taller than
  the screen, so the ≥ 98% arrival never came and the page ended 20px under it. R5 drops the floor on wide screens
  (it already scales with --u).
- Portfolio order: Cover → App UI Showcase → Overview → Desk Research → User Research → User Survey → Insight → Preview
  → Closing, on "/" and /proto/portfolio.
- Figma (Design Refinement 1cyTMbTVQECCp5zbINgGSu, page 95:646): new top-level frame 132:774 "09 Closing · Final sync
  2026-12-23" under the 06 wrapper (100:659, untouched). Components: Print Slot 132:779, Receipt 133:774. Representative
  final still 133:828 (1920×1080); states 133:862 (1 출력 전), 133:896 (2 핵심 가치), 133:930 (3 감사 문구), 133:964
  (4 최종 정지); spec cards 133:998. Differences: value text 600 → Bold (no SemiBold in Figma's Noto Sans KR); fibre =
  Noise 4.5%; curl / torn edge = their 1920×1080 projection as vectors; headline renders about 1.7% narrower.
- QA (local production :3100, one browser): 9-section walk 1920 / 1440×900 / 1536×730 (69 drives, 1160–1222ms),
  Closing at 1920 / 1440 / 1536×730 / 1280×600 / 820 / 390 / Reduced Motion; print B measured 136–144 start,
  2723–2737 settle from arrival. Cold first entry: one 227ms frame at the print start (warm 0), recorded like the
  Overview first-entry limitation, not optimized.

## P20 · Closing confirmed + production redeploy (user 2026-12-23)
- Closing R5-D+ / B 2800ms / Payment → Closing 1200ms Sine confirmed as final; sections 01–08 unchanged.
- Known Limitation: a fresh browser profile shows one long frame when the receipt starts printing on the first
  entry (local production 227ms; re-entry and a warm browser 0 frames over 50ms). Rendering kept as is, no optimization.
- Figma: Integration overview 101:844 → "9 sections" with a Closing card (135:914 → 132:774); nothing else changed.
- explore/closing fast-forward merged into main and pushed to the existing repository; Vercel deploys main.
- Production QA (https://ikea-portfolio.vercel.app, 2026-12-23, one browser, sequential): final-qa2 (6 viewports,
  69 drives per wide viewport incl. Payment → Closing, Guide restore, Pretendard, BNB, Reduced Motion, 820 / 390 static,
  metadata / OG / favicon), closing.sh (drive 1202–1203ms, print start 137–141 / settle 2723–2736, reverse to 24,
  no replay, off-screen pause, cancel, keys, 1280×600), perf ×2 (FCP 960 / 960, LCP 960 / 1072, CLS walk 0.035 / 0.034,
  p95 6.7), clperf (cold first entry 233ms once, warm 0): all pass, errors / failed / broken / overflow 0.

## Open
- Mixed effects.
- Stage 01 intro paragraphs, typography and hierarchy: the user adjusts them in Figma later (not redesigned here).
- Figma sync of the integrated web and final design fine-tuning: after the user reviews /proto/portfolio.
