# Latest result — Figma 동기화 잔여 문제 보정 및 사용자 수정사항 반영 (2026-12-21)

이전 보고(2026-12-19 디테일 개선 및 Figma 동기화)는 `.qa/preview/pay/shots/latest-result-r5.md`에 보관했다.

**보존 확인**
- 기존 Figma 7개 페이지와 사용자 수정사항(Part Head Body 오버라이드)은 수정·삭제하지 않았다.
- Figma 변경은 아래 7절의 레이어만 부분 수정했다. 전체를 다시 가져오지 않았다.
- 최종 웹 통합·배포는 진행하지 않았다. 사용자의 Figma 상세 수정이 끝날 때까지 보류한다.

## 1. 사용자 Figma 변경사항 (페이지 `95:646`, 이전 동기화와 비교)

- **바뀐 것:** 5개 Part Head 인스턴스의 Body 텍스트만 바뀌었다.
- **바뀌지 않은 것:**
  - Kicker, Title, Sub Title
  - 주석 24개의 문구(오버라이드는 width·height·name뿐)
  - Part 프레임 간격(itemSpacing 64)
- **모든 파트 공통**
  - 단어 변경 없음. 줄바꿈과 문단 구분만 바뀌었다.
  - Line height 160% → 150%.
  - Body 전체가 #666 Noto Sans KR Medium 16 단일 run이다. 잉크 강조 키워드(Key Echo의 key)는 없다.

| 파트 | Body 노드 | 변경 |
|---|---|---|
| Main home | `I100:664;100:655` | Line height 150%. 폭 520 고정 유지, 수동 줄바꿈 없음 |
| Category | `I100:708;100:655` | 2문단. 1문단은 "보여주고," 뒤, 2문단은 "통해" 뒤에서 줄바꿈. 문단 사이 빈 줄. Hug width 644 |
| PLP | `I100:740;100:655` | 1문단 "걸쳐," 뒤 줄바꿈. 빈 줄. 2문단 "이를 통해 … 설계하였습니다."는 한 줄. Hug 774 |
| PDP | `I100:764;100:655` | "구성하고," 뒤, "있게 하고," 뒤 줄바꿈. 문단 사이 빈 줄. Hug 745 |
| Payment | `I100:804;100:655` | "결제하는지," 뒤 한 번 줄바꿈. Hug 754 |

Figma Head 텍스트는 왼쪽 정렬이고, 웹 데스크톱 Head는 오른쪽 정렬이다. 이전 동기화 때부터 왼쪽 정렬이었으므로 사용자 변경이 아니라고 판단했다. 그래서 웹 정렬은 유지했다.

## 2. 사용자 변경사항의 웹 반영 결과

- **`preview-data.ts`**
  - Category, PLP, PDP(카피 A), Payment의 `intro2`에 사용자 줄바꿈을 `\n`으로 넣었다.
  - 모든 파트의 `keys`를 `[]`로 바꿨다. 이전 Key Echo 강조로 되돌리지 않는다.
  - Main home과 비교용 카피 b·c는 변경하지 않았다.
- **`PreviewVariants.tsx`**: 줄바꿈이 있는 문단에 `pv-p--br` 클래스를 붙인다(`white-space: pre-line`).
- **`preview.css`**
  - `--pv-tx-lh` 1.6 → 1.5. `--pv-in-gap` 12 → 24px(빈 한 줄 = 16 × 1.5). Lead → Body 간격은 18px로 유지했다.
  - 수동 줄바꿈 Body는 520px 제한을 풀고 줄 길이로 폭을 정한다(Figma hug와 같음).
  - 웹 폰트는 같은 줄을 Figma보다 10–17px 넓게 그린다(PLP 784 / PDP 755 / Payment 761px vs 774 / 745 / 754). 1920에서 744px 열을 넘어 줄이 다시 꺾였다.
  - 그래서 Body가 열 왼쪽으로 최대 48px 넓어질 수 있게 했다. 오른쪽 끝은 열에 고정되고, 뷰포트 가장자리와 최소 16px 떨어진다.
- **실측(렌더 줄 수 / Figma 줄 수)**

| 뷰포트 | Category | PLP | PDP | Payment | 오른쪽 끝 |
|---|---|---|---|---|---|
| 1920×1080 | 2/2, 2/2 | 2/2, 1/1 | 2/2, 2/2 | 2/2 | 904 고정 |
| 1536×730 | 2/2, 2/2 | 3/2, 2/1 | 2/2, 3/2 | 4/2 | 712 고정 |
| 1440×900 | 3/2, 2/2 | 3/2, 2/1 | 2/2, 3/2 | 4/2 | 664 고정 |
| 820(≤900 정적) | 2/2, 2/2 | 2/2, 2/1 | 2/2, 2/2 | 2/2 | 가운데 |

- 1440과 1536은 열(604 / 648px)이 Figma 기준 폭보다 좁아 줄이 꺾인다. 의도된 동작이다.
- 가로 넘침은 없다. 문단 간격은 24px로 측정됐다.

## 3. Pretendard 및 Font Weight 복원

- **상태: 차단됨. 복원 완료가 아니다.**
- **원인:** Figma 세션의 `listAvailableFontsAsync`에 Pretendard가 없다.
- **현재 Live Device 텍스트:** 10개 기기에 685개 TEXT 노드가 있다(State Label 포함 705개). 모두 Noto Sans KR이다(Bold 347, Medium 200, Regular 158). 웹 600(SemiBold)이었던 178개 run도 Bold로 바뀌어 있다.
- **준비된 것:** `.qa/figma-sync/gen-font.js`
  - 2026-12-19 웹 캡처의 computed style(`runs.json`)과 Figma 노드를 매칭한다. 기준은 텍스트 앞 18자와 크기다.
  - 맞는 노드에 Pretendard와 원래 굵기(600 → SemiBold 포함), line height, letter spacing, 정렬을 적용한다.
  - Pretendard가 없으면 아무것도 바꾸지 않고 오류를 반환한다.
  - Live Device만 대상이다. 포트폴리오 Title·Body 컴포넌트는 기존 폰트를 유지한다.
- **Dry run(Category 09, `102:615`):** 55/55 매칭, 미매칭 0. 크기·line height·자간·정렬 차이 0. 복원할 것은 family와 weight뿐이다. 나머지 9개 기기의 dry run은 적용할 때 같은 스크립트로 먼저 실행한다.
- **사용자 조치**
  1. Pretendard를 PC에 설치한다. OTF 또는 TTF로, SemiBold 포함 전체 굵기를 설치한다.
  2. Figma 데스크톱 앱(또는 Figma 폰트 설치 프로그램)을 다시 시작한다. 그다음 파일을 다시 연다.
  3. 다시 연 뒤 요청하면 기기별로 dry run → 적용 순서로 실행한다.

## 4. Figma 세부 효과 보정 (한 번의 호출로 124개 노드 수정, 누락 0)

| 항목 | 원인 | 조치 |
|---|---|---|
| Category 비활성 pill 아이콘 흰 박스 | 웹은 `mix-blend-mode: multiply`, Figma는 Normal | 89개 아이콘 프레임(`Image` 61×44)의 blendMode → MULTIPLY |
| Category pill 그라데이션·블러 | 웹 pill은 거리별 단색 단계(255/255/219/160/96/56/46)이다. 그라데이션과 블러는 없다 | Figma 값이 이미 같아 변경하지 않음. 흰 박스(위 항목)가 문제의 실제 원인 |
| 탭 바 유리 효과 | BACKGROUND_BLUR 32 + 흰색 72%가 이미 있음 | 변경하지 않음 |
| ✦ 탭 아이콘 선 두께 | 웹은 stroke 4를 도형으로 마스크. Figma는 3.97 CENTER로 두꺼움 | 14개 벡터 strokeWeight 1.986, strokeAlign INSIDE |
| Category 상태바 아이콘 | 웹은 어두운 화면에서 `invert(1)`. Figma는 검정 | 3개 기기의 Cellular·Wifi·배터리 → 흰색. 밝은 화면 기기는 검정 유지(정상) |
| Category GNB 아이콘 | 같은 invert | stroke #111 → #EEE (6개) |

`102:1019` 스크린샷으로 확인했다:
- 아이콘 뒤 흰 박스가 없다.
- 상태바와 GNB 아이콘이 보인다.
- ✦ 탭 아이콘은 외곽선으로 보인다.

## 5. Category · Showcase 인터랙션

**Category → PLP (4-1)**

| 1920×1080 | Before | After |
|---|---|---|
| 탭 전환 | ~222ms | 138ms |
| 카드 열림 시작 | ~600ms | 358ms |
| 카드 완전히 열림 | 741ms(기기 43%만 보임, push 65%) | 496ms(기기 100% 보임, push 0) |

- After 다른 뷰포트: 1440×900 575ms(기기 91% 보임), 1536×730 607ms(84%).
- 기존 확정값은 그대로다: 드라이브 1200ms Sine, 주석 순서 09–11, Stage 수.
- 핸드오프 안의 짧은 시간만 바꿨다: 슬라이드 420 → 320ms, 펼침 420 → 340ms, 「침대」 누름 지연 150 → 60ms. **사용자 승인이 필요하다.**

**Showcase 첫 전환 지연 (4-2)**
- **증상:** 브라우저를 처음 띄웠을 때 첫 드라이브 착지 프레임 1개가 173–190ms 걸렸다(1536×730에서 재현).
- **원인:** GPU 셰이더 컴파일이다. Chrome trace의 GPU 프로세스에서 `CreatePipelineAsyncEvent` → `ShaderModuleD3D11::Compile`(60 + 110ms)이 보였다. 파이프라인은 "AnalyticRRect + RadialGradient …"이다.
- **발생 조건:** 스포트라이트 `.sc-b::after`가 착지 프레임에서 다시 래스터될 때 처음 컴파일된다.
- **원인이 아닌 것:** 스크립트(long animation frame의 blocking 0), 폰트, 이미지(로고 lazy 로드 7ms).
- **분리 실험(각각 새 브라우저):**
  - 스포트라이트를 숨기면 지연이 없다.
  - border-radius를 없애도 지연이 남는다.
  - `will-change: transform`이면 지연이 없다.
- **조치:** `showcase.css`의 데스크톱 모션 규칙 `.sc-b:not([data-still])::after`에 `will-change: transform`을 추가했다.
- **검증(새 브라우저 첫 드라이브):** 1536 = 1202 / 1200ms, 1920 = 1201ms, 1440 = 1201ms.
- **부작용 확인:** 정지 상태 화면 픽셀 차이는 최대 2/255이다. 2보다 큰 채널은 0개다(3개 뷰포트).
- Duration과 Easing은 바꾸지 않았다.

## 6. Payment Reduced Motion 검증 (4-3)

**발견한 문제와 수정**
- **문제:** RM에서도 주석 엔진(`useRailCallouts`)이 기기 스크롤 760ms tween과 연결선 draw를 실행했다.
  - Step 23 진입 150ms 시점에 앱 스크롤이 24px(목표 325px)이었다.
  - Guide 끝 상태가 draw가 끝난 뒤에 적용됐다.
  - 점이 늦게 나타났다.
- **조치:** RM일 때 step이 바뀌는 즉시 기기 스크롤, 선, 점, 이전 선 제거, land(guide 끝 상태)를 적용한다. 일반 모션 경로는 바뀌지 않았다. SPEC.md에 기록했다.

**수정 후 결과** (`/proto/portfolio`, RM, 1920 / 1440 / 1536, step 20–24, +150ms · +1.6s · +4.6s)

| 확인 | 결과 |
|---|---|
| prefers-reduced-motion 적용 | true |
| 페이지 드라이브 | 없음(스크롤 위치 그대로) |
| 앱 내부 스크롤 | 20–22 = 0, 23–24 = 325. +150ms부터 최종값. 이후 변화 없음 |
| Guide 끝 상태 | fields / r5 / same / price / disc. +150ms부터 적용 |
| 연결선 점 | +150ms부터 최종 위치. 이후 변화 없음 |
| 실행 중 애니메이션 | +1.6s 이후 0. +150ms에는 주석 잉크 opacity fade(360ms, 30% → 100%)만 있음 |
| 배송 방법 자동 데모 | 실행 안 됨(메뉴 자동 열림 없음, `data-demo` 없음) |
| Push 레이어 / BNB | from layer 없음, BNB 없음 |
| 직접 배송 방법 탭 | 메뉴 열림, `animation: none`, 실행 중 애니메이션 0. 연결선 점 678 그대로. Esc 닫힘 / 바깥 탭 닫힘 |

- 나머지 rail 파트(Category, PLP, PDP)도 RM에서 확인했다. 16개 step 모두 +150ms 상태가 +1.6s 상태와 같다(1920 / 1536).

## 7. 변경된 Figma 노드 ID 및 URL

- 파일 URL: https://www.figma.com/design/1cyTMbTVQECCp5zbINgGSu/IKEA-Portfolio-%E2%80%94-Design-Refinement?node-id=95-646
- 노드별 URL: 위 URL에서 `node-id=` 뒤를 노드 ID로 바꾸고, `:`를 `-`로 바꾼다.

| 변경 | 노드 |
|---|---|
| Pill 아이콘 blend MULTIPLY (89) | 기기 `102:615`, `102:1019`, `102:1361` 내부 `Image` 프레임 |
| ✦ 탭 벡터 stroke | `102:591`, `999`, `1341`, `1683`, `2094`, `2324`, `2557`, `2847`, `3080`, `3377`, `3610`, `3910`, `4217`, `4681` |
| Category 상태바 흰색 | `102:947`, `949`, `952`, `956`, `957` / `102:1289`, `1291`, `1294`, `1298`, `1299` / `102:1631`, `1633`, `1636`, `1640`, `1641` |
| Category GNB stroke #EEE | `102:968`, `972`, `1310`, `1314`, `1652`, `1656` |

- 사용자 Body 노드(1절)는 읽기만 했다.

## 8. 웹 URL

- 통합 페이지: http://localhost:3000/proto/portfolio
- Preview 단독: http://localhost:3000/proto/preview

## 9. QA 결과 및 미해결 사항

모든 브라우저 QA는 `bash .qa/run.sh`로 순차 실행했다(브라우저 1개). 실행 후 `status.sh`는 매번 테스트 Chrome 0이었다.

| 검사 | 결과 |
|---|---|
| `tsc --noEmit`, `eslint` (preview, showcase) | 오류 0 |
| 포트폴리오 walk 1920 / 1440 / 1536 | 주석 01–24 모두 도달. 드라이브 hook 68회, ms = 설정 dur(1200, User Research 1159). 콘솔·페이지 오류 0 |
| Part Head 줄 구조 4개 뷰포트 | 2절 표 |
| Payment RM 3개 뷰포트 + rail 파트 RM 2개 뷰포트 | 6절 |
| Payment suite r6 (fid, flow 6세트, hand, rm, reg) | flow 드라이브 1200–1215ms, 점 오차 ≤1px, guide 순서 정상. hand 금액·수량 정상. reg 점 위치는 r5와 같음 |
| Category 핸드오프 / Showcase 첫 드라이브 | 5절 |

- reg의 `headMaxY`(그리는 중 선 머리의 최대 y)는 r5와 다르다. 착지한 점 위치는 같다. 그리는 중 샘플링 타이밍 차이로 추정한다. 일반 모션 코드 경로는 바뀌지 않았다.

**미해결 / 확인 필요**
1. Pretendard: Figma 환경에 없어 차단됨(3절). 사용자 설치가 필요하다.
2. Category 핸드오프 내부 시간 변경(5절): 사용자 승인이 필요하다.
3. Head 정렬: Figma는 왼쪽, 웹은 오른쪽이다. 이전 동기화부터 있던 차이다.
4. Body 자간: Figma −3%(−0.48px), 웹 −0.4992px. 미세 차이이며 이전부터 있었다.
5. RM의 주석 잉크 opacity fade(360ms)는 남아 있다. 이동이 없는 fade라서 유지했다. 완전히 끄려면 한 줄 CSS다.
6. 최종 웹 통합·배포: 사용자 Figma 상세 수정이 끝날 때까지 보류한다.
