# Latest result — 전체 8개 섹션 통합 및 Live Device 공통 Typography 적용 (2026-12-19)

이전 보고(Preview 통합)는 `.qa/preview/pay/shots/latest-result-r3.md`에 보관했다.

이번 단계에서 사용자의 Figma 원본은 변경하지 않았다. Figma는 읽기만 했다.

## 1. 전체 8개 섹션의 통합 구조

### URL과 구성

- URL: `/proto/portfolio`
- 파일: `app/proto/portfolio/page.tsx`
- 구성: `ShowcaseClient desk ur us ins` + `PreviewClient`
  - `ShowcaseClient`: Cover → Showcase → Overview → Desk Research → User Research → User Survey → Insight. 기존 확정 체인을 그대로 사용한다.
  - `PreviewClient`: Preview 5개 Part, Annotation 24개.

### 섹션 간 연결

- 각 섹션은 승인된 자체 전환 hook을 그대로 쓴다. Duration, Easing, Trigger를 하나의 값으로 덮어쓰지 않았다.
- 새로 만든 것은 Insight → Preview 연결 하나다.
  - 파일: `preview/useAutoPreview.ts`.
  - 승인된 `useAutoInsight` 모델을 복사했다. 1200 ms Sine, 새 제스처 1회.
  - 시작점: Insight Stage 04 정지 위치.
  - Preview의 Stage hook들은 이 연결을 "앞선 drive"로 인식한다(`[data-pvh]`). 그래서 같은 제스처의 관성으로 Stage가 넘어가지 않는다.

### 제외한 것

- 통합 화면에 없는 것: QA 패널(`?qa`일 때만 표시), 비교 시안 UI.
- User Survey 비교 CSS를 import하지 않았다. 잠긴 User Survey와 class 이름이 겹치기 때문이다.
- 단일 섹션 페이지와 비교 페이지는 회귀 검증용으로 유지했다.

## 2. 각 섹션의 최종 승인 디자인 반영 여부

| 섹션 | 사용한 구현 | 반영 |
|---|---|---|
| Cover | Prototype 02 Flatpack Route, auto 1200 ms linear | ✓ |
| App UI Showcase | Formation + 04+ Soft Spotlight, Auto 1200 ms Sine, Viewer | ✓ |
| Overview | 08-A+ Photorealistic Pendant, crossfade, Auto 1200 ms | ✓ |
| Desk Research | C++ Two-stage, Unit Chart 800 ms, count-up, Stage drive | ✓ |
| User Research | C+ Editorial Voice, Focused Highlight 30%, Index-line focus | ✓ |
| User Survey | A+R2 Content Peek, Figma 동기화본(US_FINAL) | ✓ |
| Insight | J Hybrid + Persona Message + Sequenced Scroll, 전 Stage drive | ✓ |
| Preview | 5 Part 확정 구성, 24 Annotation | ✓ |

- 비교 시안이나 미채택 안은 쓰지 않았다. 각 섹션의 FINAL 모듈만 사용했다.

## 3. 전체 통합 페이지 URL

- 통합: `http://localhost:3000/proto/portfolio`
- 바로가기(QA / 직접 접근): `?at=pv`(Preview). 기존 `?at=ur|us|us2|in` 등도 그대로 동작한다.

## 4. Live Device Typography 검증 및 수정 사항

### 적용 범위

- 포트폴리오의 모든 Live Device 앱 UI: Cover, Showcase, Preview 5개 Part.
- 포트폴리오 본문(Index, Title, 본문, Note)은 Noto Sans KR을 유지했다.

### 수정 사항

- Pretendard를 공통으로 로드한다.
  - `_app/fonts.ts`를 `app/proto/layout.tsx`에서 한 번만 로드한다.
  - `.ika`의 `--ika-font`를 Pretendard로 바꿨다(`_app/app.css`).
  - Preview 페이지별로 따로 감싸던 wrapper를 제거해 중복 로딩을 없앴다.
- Main home(54:2024) 수치. Cover와 공유하는 앱이므로 전체 앱에 적용했다.

| 요소 | 이전 | 수정 후 |
|---|---|---|
| 섹션 제목 자간 | −0.02em | 0 |
| 리스트 행 LH | 기본값 | 120% |
| 가격 LH | 기본값 | 120% |
| carousel padding | 20 | 16 |

- carousel padding 변경으로 카드와 행 텍스트의 x 좌표가 Figma와 같아졌다(오차 4 → 0–1 px). Figma 기준: carousel padding 16, 행 이미지 x 32, 텍스트 x 100.
- Category, PLP, PDP, Payment 수치는 이전 라운드에서 맞춘 값을 유지했다.

### 렌더링 검증 (computed style, 같은 배율)

- 앱 인스턴스 7개(Cover 2개, Preview 5개)의 모든 텍스트 노드와 `button`/`input`이 Pretendard로 렌더된다.
- Noto 상속, fallback, 브라우저 기본 폰트, weight 오매핑: 0건. 400, 500, 600, 700 모두 loaded.
- Figma 대비 글자 위치 오차(dy):

| Part | 오차 |
|---|---|
| Category | ≤1 px |
| PLP | ≤1 px |
| PDP | ≤2 px |
| Payment | ≤1.4 px |
| Main | 최대 19.4 px (8절 예외) |

- Main의 font, size, weight, LH, 자간은 측정한 모든 행이 Figma와 같다.

## 5. 폰트 최적화 전후 용량

### 방식

- 도구: wawoff2 2.x(Google WOFF2 인코더의 wasm 빌드).
- 설치 위치: 세션 임시 폴더. 프로젝트 의존성에는 추가하지 않았다.
- Subset 없이 변환했다. Hangul 음절 11,172자, Latin, 기호를 모두 유지하므로 이후 Figma 문구가 바뀌어도 fallback이 생기지 않는다.

### 용량

| Weight | OTF | WOFF2 | 비율 |
|---|---|---|---|
| Regular | 1,574,352 | 790,860 | 50.2% |
| Medium | 1,584,068 | 803,536 | 50.7% |
| SemiBold | 1,583,704 | 813,296 | 51.4% |
| Bold | 1,576,660 | 818,908 | 51.9% |
| 합계 | 6.32 MB | 3.23 MB | −49% |

### 동일성 검증

- Round-trip 비교 결과, 모든 table이 byte 단위로 같았다. 예외는 `head`의 WOFF2 변환 표시뿐이다(CFF, cmap, name 동일).
- 렌더 픽셀 비교(OTF 때 캡처 vs WOFF2 캡처):
  - PLP와 Payment: 차이 0 px.
  - Category: 정지 상태 0 px. 나머지 차이는 캡처 시점의 wheel 위치 차이다.
  - PDP와 Main의 차이는 의도한 수정(₩ 분리, padding)에서 온 것이다.

### 라이선스와 로딩

- 라이선스: OFL 1.1. Reserved Font Name이 없어 이름을 유지했다. `_app/fonts/NOTICE.md`에 기록했다.
- 원본 OTF는 프로젝트에서 제거했다.
- 로딩: `display: swap`, next/font의 metric 보정 fallback, preload 없음. 페이지가 쓰는 weight만 받는다.

## 6. Guide 및 작은 화면 대응 결과

### Guide 효과

- 앱을 직접 조작하면 첫 입력에서 Guide 효과(`data-g`: 흐림, 외곽선, 순서 표시)가 해제된다. CSS로 260–360 ms 동안 fade된다.
- 데모가 다시 시작되면 해당 pass가 자기 박자에 Guide를 복원한다.
- 측정(1920, 통합 페이지):

| 위치 | 조작 전 | 조작 직후 | 복원 시점 |
|---|---|---|---|
| PLP 13 | rows | 해제 | 4.0 s 후 rows |
| PDP 16 | – | 해제 | 3.3 s 후 gaps |
| Payment 21 | r3 | 해제 | 3.4 s 후 r1 |

- Payment suite의 hand 항목도 사용자 스크롤 후 `g` 값이 빈 값임을 확인했다.

### 900 px 이하

- Preview의 모든 Part가 정적이다(`usePreviewStill`).
  - Main은 기존 StaticPreview를 쓴다.
  - Category–Payment는 같은 문법의 1열 배치다: Part 소개 → 앱 → Annotation 전체.
- 820 px 측정:
  - Annotation 24개 표시.
  - Stage hook 0, 연결선 0, 터치 점 0, Guide 0, 가로 overflow 없음.
  - 실행 중 애니메이션 1개: Main 앱 자체의 아이디어 marquee. 앱 기능이며 데모가 아니다.
- 다른 섹션의 반응형 정책은 바꾸지 않았다.

### Reduced Motion(1920)

- 애니메이션 0, Stage hook 0, 연결선은 정적 1개, 가로 overflow 없음.
- 기존 승인 정책(넓은 화면에서는 rail 배치를 유지하고 Step별 정적 상태 표시)을 그대로 유지했다.

## 7. 섹션 간 인터랙션 및 전체 QA 결과

### 전체 왕복

- 스크립트: `.qa/portfolio/walk.sh`.
- 1920×1080, 1440×900, 1536×730에서 Cover → Preview 끝까지 정방향과 역방향을 모두 통과했다.
- 8개 섹션의 구성과 순서: 누락 0. Preview Annotation 24/24.
- 각 해상도 drive 수: 정방향과 역방향 합계 68–69회. 섹션 사이 충돌과 Stage 건너뜀은 없었다.
- 콘솔 오류와 페이지 오류: 0.

### Stage 이동 시간(4-3) 분석

- hook이 직접 기록한 값(`data-auto-run` dur, `data-auto-done` ms) 기준:
  - 계획 duration은 1200 ms다.
  - 1159, 1169, 1196–1198 ms인 경우는 제스처가 정지 위치에서 몇 px 떨어진 곳에서 시작한 경우다. 승인된 거리 비례 규칙에 따라 줄어든 값이다.
  - 실제 소요: 중앙값 1201 ms, 대부분 1200–1228 ms.
  - 예외 1회: 첫 Showcase drive 1378 ms. 페이지 로드 직후 무거운 프레임 1개가 늦게 그려진 경우다. 곡선은 시간 기준이므로 모양은 바뀌지 않는다.
- 이전 보고의 1117–1227 ms는 QA 측정 방식에서 생긴 값이다.
  - 측정 방식: 8 ms 간격 polling에서 0.5 px 이상 움직인 첫 시점부터 마지막 시점까지.
  - Sine 곡선은 시작과 끝 수십 ms 동안 움직임이 0.5 px 미만이라 이 구간이 빠지고, polling 오차가 더해졌다.
- 결론: 1200 ms Sine 정책을 지키고 있다.

### 통합 중 발견하고 수정한 문제

1. Insight Stage 04 뒤 빈 스크롤:
   - 증상: Stage 04 뒤에 아무 변화 없는 스크롤이 약 880 px 있었다.
   - 수정: Preview drive의 시작점을 Insight Stage 04 정지 위치로 바꿨다. 잠긴 Insight 코드는 수정하지 않았다.
2. Payment 끝 아래에서의 역방향 재진입:
   - 증상: wheel 한 번에 Stage 24 정지 위치를 14 px 지나쳤다(1440).
   - 수정: 마지막 Stage 정지 위치에서 멈추도록 했다(`usePreviewStage`).

### 회귀

- Payment suite r4(254 s) 통과:
  - geo ≤0.3 px.
  - hand-over, 수량, 네트워크 0.
  - Reduced Motion.
  - push 연속성(pdpTop 1134).
  - PDP 복귀와 재개, PLP → PDP 회귀.
- 시각 확인: Cover, Live, Showcase formation이 Pretendard로 정상 렌더되었다.
- tsc, eslint(`app/proto`) 통과.

## 8. 기존 확정 사항과의 차이 및 미해결 사항

### 사용자 지시로 바뀐 기존 확정값

- Cover와 Showcase 앱 UI의 폰트가 Noto에서 Pretendard로 바뀌었다.
- Main home 앱의 자간, LH, carousel padding(20 → 16)이 바뀌었다. 이 앱은 Cover와 공유한다.

### 승인된 예외로 유지한 것

- Main home의 세로 모듈 간격과 carousel 도트 행(FINAL 웹 레이아웃). 페이지 아래로 갈수록 Figma보다 최대 19.4 px 아래에 있다.
- Main home의 행 간격. 웹은 행 64 + gap 4, Figma는 60 + 12다. 세로 누적 차이에 포함된다.
- Part head(우측 정렬, Noto)와 Figma 인트로 그룹(가운데 정렬, Pretendard)의 차이.

### 미해결

- Cover Figma(Design Refinement 0:1)의 앱 폰트와 수치는 이제 웹과 다를 수 있다. Figma 동기화 단계에서 확인이 필요하다.
- line-height 상자가 Figma보다 큰 텍스트(PLP, PDP 일부)가 있다. 글자 위치는 ≤2 px로 일치한다.

## 9. QA 실행 시간 및 리소스 사용량

| 항목 | 소요 |
|---|---|
| 8섹션 walk | 1920: 200 s, 1440: 189 s(재검증 포함), 1536: 약 190 s |
| checks | font, guide, RM, 820 실행 |
| WOFF2 캡처 비교 | 1회 |
| Payment suite r4 | 254 s |
| typography audit | 2회 |

- 실행 방식: `.qa/run.sh`만 사용, 순차 실행, 테스트 브라우저 1개.
- 테스트 Chrome 사용량: 1 인스턴스, 12–14 프로세스, 약 1.0–1.2 GB.
- 시스템 RAM은 26–27 / 31.7 GB였다. 대부분 사용자 프로그램이 쓰는 양이며 건드리지 않았다.
- 종료 후 테스트 Chrome은 0개다.

## 10. Figma 동기화 및 사용자 상세 조정을 위한 다음 작업 방향

1. 사용자가 `/proto/portfolio`에서 전체를 검토한다.
2. 승인 후 Figma Design Refinement에 다음 항목을 동기화한다(사용자 원본은 건드리지 않음).
   - Live Device 앱 폰트를 Pretendard로 변경.
   - Main home 수치.
   - Preview 5개 Part, 900 px 이하 정적 화면, Guide 해제·복원 명세.
   - Insight → Preview 전환 상태 프레임.
3. 사용자가 Figma에서 Stage 01 문단과 위계, 포트폴리오 본문 Typography를 직접 조정한다. 그 결과를 웹에 반영한다.
4. 남은 결정:
   - Main home 세로 간격을 Figma에 맞출지. 현재는 FINAL 웹 레이아웃을 유지하고 있다.
   - Cover Figma의 앱 폰트를 동기화할지.
