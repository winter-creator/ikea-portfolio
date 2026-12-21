# Latest result — Preview 전체 통합 및 Figma 디자인 정확도 개선 (2026-12-19)

이전 보고(Payment 69:744 정정)는 `.qa/preview/pay/shots/latest-result-r2.md`에 보관했다.

이번 범위는 Preview 5개 Part 통합까지다. 다음 두 가지는 사용자 검토 후 진행한다.

- 8개 섹션 전체 연결(Cover → Preview)
- Figma 수정

## 1. 통합 구조 및 구현 방식

### 통합 페이지

- 파일: `app/proto/preview/page.tsx`, `PreviewClient.tsx`.
- 확정 구성만 순서대로 렌더한다. 각 Part의 확정 컴포넌트를 그대로 재사용하므로 Part별 로직은 하나뿐이다.

| Part | Annotation | 구성 |
|---|---|---|
| Main home | 01–08 | A+ Live Demo + Sticky Context |
| Category | 09–11 | tab · slide · intro |
| PLP | 12–14 | rail · guide · push |
| PDP | 15–19 | five · guide · copy A |
| Payment | 20–24 | five · guide, BNB 없음 |

- 통합 페이지에 넣지 않은 것: P01 Cover, Rail, 비교 패널, `.pvx-gap` 라벨, 개발용 UI.
- 비교 페이지 `/proto/preview/refinement`는 회귀 QA용으로 유지했다.

### Part 간 연결

- 앞 Part의 마지막 Stage에서 다음 Part Head로 넘어간다. 이동은 1200 ms Sine drive 한 번이다(P6 push).
- 뒤로 가면 앞 Part의 상태가 복원된다. 데모는 해당 Step 위치에서 다시 시작한다.

### 비활성 Part 정지 (신규)

- 파일: `refinement/useRailCallouts.ts`, `refinement/preview.css`.
- callout 엔진의 frame loop는 섹션이 화면 ±1 viewport 안에 있을 때만 돈다(IntersectionObserver 사용).
- 화면 밖 섹션에는 `data-off`가 붙는다. 이 속성이 붙은 섹션은 CSS 애니메이션이 멈춘다.

### 앱 UI 폰트 (사용자 결정: "앱 UI만 Pretendard")

- Pretendard OFL OTF 4종을 직접 호스팅한다.
  - 파일: `fonts/`, `fonts.ts`.
  - 로딩: `next/font/local`, 변수 `--font-app`.
- 적용 범위는 `.pv .ika`뿐이다. 포트폴리오 텍스트는 Noto Sans KR을 유지한다.
- 라이선스는 `fonts/NOTICE.md`에 있다. 새 npm 패키지는 추가하지 않았다.

### Payment 배송 방법 시연 옵션

- 파일: `pay/PayApp.tsx`, `pay/pay.css`.
- 배송 방법 선택을 누르면 선택 목록(listbox)이 열린다.
  - 머리말: "시연용 선택지 · 실제 배송 옵션과 무관해요".
  - 항목: 택배 배송(`원본`), 일반 배송(`시연`), 희망일 배송(`시연`).
- 시연 옵션을 고르면 표시 값만 바뀌고 토스트가 뜬다. 금액, 요금, 규칙은 바뀌지 않는다.
- 조작: Esc, 바깥 탭, 방향키.
- 배송 방법 행이 하단 바 바로 위에 있다. 그래서 팝오버는 값 상자 위로 열린다.
- 출고 예정일은 원본의 단일 값을 그대로 쓴다.
- 실제 결제, 데이터 전송, 저장은 일어나지 않는다.

### 기록

- SPEC.md:
  - P10: FINAL로 갱신.
  - P11 통합, P12 앱 UI 폰트, P13 가시영역 top 측정: 추가.
  - Open: 갱신.
- `preview-data.ts`: PAY 주석 갱신.

## 2. Part별 Figma 기준 프레임

| Part | 앱 UI 기준(To-Be Preview) | 비고 |
|---|---|---|
| Main home | `54:2024` home design(preview) 390×2880 | FINAL, Cover와 앱 공유 |
| Category | `14:435` 01, `54:4373` 02, `14:538` 03 | 각 390×844 |
| PLP | `28:970` Category design 04 (preview) 390×1549 | |
| PDP | `28:717` Category design 05 (preview) 390×2091 | |
| Payment | `69:744` Payment design(preview) 390×1169 | 사용자 정정 기준 |

- 포트폴리오 UI(Part head, Rail, Note)는 승인된 Design Refinement / 웹 디자인을 기준으로 했다.
- 비교 조건:
  - 앱 px = `.ika-screen` 폭 / 390. Figma와 같은 배율로 맞춘 값이다.
  - 화면 크기: 1920×1080.

## 3. 발견 및 수정한 불일치

### 근본 원인

- Figma 앱 프레임은 Pretendard인데, 웹은 Noto Sans KR로 렌더했다.
- 그래서 Category, PLP, PDP의 글자 크기는 평면 이미지의 Noto 잉크 폭에 맞춘 보정값이었다.
- 이번에 폰트를 Pretendard로 바꾸고 크기, 굵기, 자간을 Figma 값으로 되돌렸다.
- 검증은 브라우저 computed style과 실제 렌더 위치(Range)로 했다. 스크립트: `.qa/preview/audit/audit.sh`.

### PLP (`plp.css`)

| 요소 | 이전 | 수정 후 |
|---|---|---|
| 제목 | 28 | 24, 자간 −4% |
| 서브카테고리 라벨 | 11 | 12 |
| 칩 | 15 | 14, 자간 −2.5% |
| 섹션 제목 자간 | Figma와 다름 | 0 |
| 카드 상품명 | 13.5 | 14, LH 16.8 |
| 카드 설명 | 12, #666 | 13, #787878, LH 15.6 |
| 카드 가격 | 15/700 | 14/600, #111 |

- 카드 정보 영역과 카드 2행의 위치를 Figma y 좌표에 맞췄다.
- 함께 이동한 것: guide 행 위치, 순서 마커 위치.

### PDP (`pdp.css`, `PdpApp.tsx`)

| 요소 | 이전 | 수정 후 |
|---|---|---|
| pill | 13/500 | 14/400 |
| 상품명 | 15.5 | 16, 자간 +2% |
| bullet | 13 | 14, 자간 −4%, #111 |
| 가격 | 한 덩어리 | ￦ 16 + 숫자 18/700으로 분리 |
| 평점 (53) | 기본 굵기 | 500 |
| 섹션 제목, 제품 설명·치수, 상품평 | 13 | 14 |
| 설명 | 12.3, #333 | 13, LH 20.8, #111 |
| 서비스 | 다른 값 | 제목 14/600 + 본문 14/400, #000 |
| 카드 제목 | 다른 값 | 14, 자간 0 |
| 악세서리 상품명 | 다른 LH | LH 14.4 |
| 악세서리 가격 | 다른 값 | 13/600 |
| 구매하기 | 다른 값 | 16/700 |
| 사이즈 버튼 | 다른 값 | 14/400 + 13, 선택 시 600 |

### Category (`category.css`)

| 요소 | 이전 | 수정 후 |
|---|---|---|
| 탭 | 13 | 14/500, 자간 −4%; 선택 시 15/600 |
| 프로모 | 다른 자간 | 자간 −4% |
| pill | 다른 자간 | 자간 +2% |

### Payment (`pay.css`)

- 총 주문금액이 900으로 렌더되던 것을 700으로 고쳤다.
  - 원인: 700 부모 안의 `<b>`가 bolder로 계산되었다.
- 총 금액과 Family 행의 자간을 −2.5%로 맞췄다.

### Main home (FINAL, `.pv` 범위만 수정, Cover 영향 없음)

- 섹션 제목 자간: −0.02em → 0.
- 리스트 행 LH: 120%.

### 수정 후 렌더 위치 오차 (dy, 앱 px)

| Part | 수정 후 | 수정 전 / 비고 |
|---|---|---|
| Category | ≤1 | |
| PLP | ≤1 | 카드 텍스트 −4.5, 2행 −10.1 |
| PDP | ≤2 | |
| Payment | ≤1.4 | 박스 geo ≤0.3 px |
| Main | 최대 19.4 | 최대 40. 4절 참고 |

### 통합 중 발견하고 수정한 동작 문제

1. Payment 역방향 진입 시 Stage를 건너뛰었다.
   - 증상: Payment 끝 아래에서 위로 스크롤해 들어오면 24에서 22로 가며 23을 건너뛰었다.
   - 원인: stop 값은 `ceil(top+k·L)+2`인데 화면 표시 Stage는 `floor((y−top)/L)`로 계산했다. 두 값이 1–2 px 어긋났다.
   - 수정: `usePreviewStage`의 허용오차를 1 px에서 3 px로 늘렸다.
2. 화면 밖 Part가 계속 동작했다.
   - 증상: 엔진 loop 5개와 Main 아이디어 marquee가 화면 밖에서도 돌았다.
   - 수정: 1절의 가시성 게이트.
3. 배송 방법 메뉴가 화면 밖으로 나갔다.
   - 증상: 페이지 scroll 0에서 메뉴가 화면 아래로 벗어났다.
   - 수정: 메뉴가 위로 열리게 바꿨다.

## 4. 승인된 디자인과의 차이로 변경하지 않은 항목

### Part head

| 구분 | 정렬 | 타이포 | 폰트 |
|---|---|---|---|
| 웹(승인된 A+) | 우측 정렬 | kicker 14/700, heading 44/700, body 16/500 | Noto |
| Figma 인트로 그룹 | 가운데 정렬 | title 24/600, quote 24/700, body 20/500 160% | Pretendard |

- 승인 디자인을 우선해 변경하지 않았다.
- 5개 Part head의 스타일이 모두 같다는 것은 측정으로 확인했다.

### 기타

- Main home의 세로 누적 차이(최대 19.4 px):
  - 원인: 캐러셀 도트 행과 모듈 간격.
  - Main home은 FINAL이고 Cover와 앱을 공유한다. 그래서 `.pv` 범위의 자간과 LH만 맞추고 구조는 바꾸지 않았다.
- Cover / Showcase 디바이스는 Noto를 유지했다. 이번 범위 밖이라 섹션 간 앱 폰트 차이는 보고만 한다.
- Stage 01 문단, 타이포, 위계는 손대지 않았다. 사용자가 이후 Figma에서 조정하기로 했다.
- line-height 상자:
  - 계산된 line-height 상자가 Figma보다 큰 텍스트가 여러 개다(예: 21 vs 16.8).
  - 글자 렌더 위치는 dy ≤2 px로 일치한다.
  - LH를 바꾸면 절대 배치 top 값을 전부 다시 맞춰야 한다. 비용 대비 효과가 낮아 바꾸지 않았다.
- Figma 자체 불일치:
  - Category pill "소파 / 암체어"만 자간 −2%이고, 나머지 pill은 +2%다.
  - 웹은 +2%로 통일했다.

## 5. 기존 미해결 이슈 처리 결과

### Category 상단 가시영역

- 고정값 112를 측정값으로 바꿨다. 계산식: max(104, 상단 chrome 하단) + 8.
- Category: 148(chrome 140 + 8).
- Main, PLP, PDP, Payment: 112로 변화 없음.

### PDP 18/19 재개 시 25 px 점프

- 고정 HOME 값(1109)을 엔진과 같은 규칙의 측정값으로 바꿨다.
  - 규칙: marker offsetTop − 104, clamp.
  - 엔진 기준값: 1134.
- 검증: 사용자 스크롤로 534까지 내린 뒤 3 s 후 정확히 1134로 돌아왔다. 18과 19 모두 overshoot가 없었다.

### Part 전환 시 상태 복원

- PDP → Payment push 후 복귀: PDP 데모가 prod Step에서 재개된다(pdpTop 1134, push 0).
- PLP → PDP 후 복귀: push 0, PLP 데모는 o2 Step이다.
- 승인 시각물 회귀:
  - geo ≤0.3 px.
  - PDP five-stage 회귀 통과.

## 6. 통합 URL

- 통합: `http://localhost:3000/proto/preview`
- 비교 / 회귀용(유지): `http://localhost:3000/proto/preview/refinement?opt=pay` 등

## 7. QA 결과 및 남은 확인 사항

### 저부하 정책 준수

- 실행: `.qa/run.sh`만 사용, 브라우저 1개, 순차 실행.
- QA 전후에 status를 확인했다. 종료 후 테스트 Chrome은 0개였다.
- 실행 중 테스트 Chrome 사용량: 1 인스턴스, 12–14 프로세스, 약 1.0–1.2 GB.

### 전체 Stage 왕복

- 스크립트: `.qa/preview/int/walk.sh`. 1회 약 140 s.
- 1920×1080, 1440×900, 1536×730에서 Main → Payment 정방향과 역방향을 모두 통과했다.
- Annotation 24개가 모두 순서대로 나타났다. 건너뜀이나 중복은 없었다.
- drive 시간: 1117–1227 ms.
- 선 끝은 모두 디바이스 안에 있었다. 착지 후 600 ms 동안 흔들림은 0이었다.
  - 예외: PDP 15 역방향에서 299–307 px 이동했다. 원인은 15 데모가 페이지를 스와이프하는 정상 동작이다. 추적으로 확인했다.
- 비활성 Part 활동:
  - 데모 상태(`data-g`, `data-demo`)는 0이었다.
  - Main marquee는 Category head 위치에서만 돌았다. 그 위치에서는 Main이 아직 ±1 viewport 안에 있다.
  - 멈춘 상태의 rAF loop는 1개였다(수정 전 5개).

### 앱 내부 직접 조작 (Payment suite r3)

- 소요 258 s. 결과 파일: `.qa/preview/pay/shots/suite-r3.txt`.
- 박스 위치: geo ≤0.3 px.
- 조작:
  - hand-over 후 3 s 뒤 데모 재개.
  - 수량 1 ↔ 9, 체크박스, 입력.
  - 네트워크 요청 0, form action 없음.
- Reduced Motion 통과.
- push 연속성 통과(pdpTop 1134 고정).
- Annotation 대상: 23은 주문 요약 금액, 24는 IKEA Family 행. inner scroll 325.
- 각 Step의 데모가 Step 위치로 돌아오는 것을 확인했다.

### 배송 방법 메뉴

- 스크립트: `.qa/preview/int/use.sh`.
- 확인한 동작:
  - 열기, `원본`/`시연` 태그, 방향키.
  - 선택 후 값과 토스트 변경, 금액 불변, 포커스 복귀.
  - Esc와 바깥 탭으로 닫기, 원본 값으로 되돌리기.
- 메뉴는 화면 안에 표시된다. 네트워크 요청은 0이다.

### 기타

- 타이포 audit: 3절 표 참고.
- 시각 비교 이미지: `.qa/preview/audit/shots/cmp-*-after-s.png`(수정 전은 `-before-s`).
- Reduced Motion(1920): Main 정적 대체, Annotation 24개, 실행 중 애니메이션 0, 패널 없음, 가로 overflow 없음.
- 820 px: Annotation 24개, 가로 overflow 없음.
- tsc, eslint(`app/proto/preview`) 통과.

### 남은 확인 사항

1. 820 px(900 px 이하) 동작:
   - Main만 정적 대체로 바뀐다. Category–Payment는 각자의 데모를 계속 실행한다(실행 중 애니메이션 최대 13).
   - 비교 페이지와 같은 동작이라 바꾸지 않았다.
   - 좁은 화면에서 전 Part를 정적으로 둘지 결정이 필요하다.
2. Guide 데모의 흐림 효과(`data-g`)가 hand-over 중에도 남는다.
   - 예: Stage 23에서 메뉴를 열면 폼이 흐리게 보인다.
   - 기존 동작이며 이번에 바꾸지 않았다.
3. Pretendard 폰트 용량:
   - OTF 4종 합계 6.1 MB(서브셋 없음). preload를 끄고 swap으로 로드한다.
   - woff2 서브셋으로 바꾸면 크게 줄일 수 있다. 변환 도구 설치가 필요하므로 승인이 필요하다.
