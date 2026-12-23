# IKEA Portfolio: Section 09 Closing 최종 반영, 9개 Section 통합, Figma 동기화, 배포 전 검증 (2026-12-23)

- 이전 보고서(Closing 6차, R5-D+ 타이밍 비교) 백업: `.qa/preview/pay/shots/latest-result-r12.md`
- 상태: 통합과 Figma 동기화를 마쳤다. 사용자 최종 검토를 기다린다.
- 하지 않은 것: main 병합, Git Push, Production 재배포. 기존 배포본(https://ikea-portfolio.vercel.app)은 바뀌지 않았다.

## 1. Closing 최종 확정 명세

| 항목 | 값 |
|---|---|
| 디자인 | R5-D+ Premium Hybrid. R5-D 종이(감열지 결, 가로 휨, 말림, 찢긴 끝, 절취선, 편집 그리드)와 R3-5의 단순 출력 슬롯 |
| 배경 · 방향 | White. 영수증이 위에서 아래로 출력된다 |
| 문구 순서 | 로고 → 가치 2 → 가치 1 → `Thank you for your time.` (핵심 가치 다음 감사) |
| 문구 | 찾는 길은 짧게 / 고르는 시간은 온전히 / Thank you for your time. 프로젝트명과 기간 문구는 없다 |
| 출력 타이밍 | B Balanced 2800ms. 도착 후 Delay 120ms, 이어서 출력 2680ms (`feedTiming.ts` B 값 그대로) |
| 구간 (ms) | F1 300 / H1 100, F2 180 / H2 100, F3 180 / H3 740, F4 400 / H4 220, F5 300 / S 160. 각 구간 `cubic-bezier(0.35, 0, 0.35, 1)`. 종이 transform 하나로 멈췄다 나아간다(stop-go) |
| 전환 | Payment Annotation 24 → Closing, 1200ms Sine Auto Complete. 독립된 제스처 한 번으로 동작한다 |
| 종료 | 출력이 끝나면 최종 정지 화면을 유지한다. 재진입 시 다시 재생하지 않는다. 화면 밖에서는 일시정지하고, 돌아오면 이어서 재생한다 |
| 정적 화면 | Reduced Motion과 900px 이하에서는 최종 정지 화면만 보인다. 이동과 애니메이션이 없다 |

## 2. 9개 Section 통합 결과

- 순서: Cover → App UI Showcase → Overview → Desk Research → User Research → User Survey → Insight → Preview → **Closing**. 적용 경로는 `/`와 `/proto/portfolio`다.
- 구조. 기존 컴포넌트를 재사용했고 같은 구현을 새로 만들지 않았다.
  - `app/proto/closing/ClosingSection.tsx` (신규): 공개용 Section. `R5`(kind dp), `useArrive`, `useAutoClosing`, `feedCss(["b"])`를 조합한다. 비교 UI는 없다. QA와 직접 접근용으로 `?at=cl`을 지원한다.
  - `app/proto/closing/closing-final.css` (신규): 공개 페이지가 불러오는 유일한 Closing CSS다. `.cl` 기본, R5 기본, R5-D 종이, D+ 슬롯이 들어 있다.
  - `useArrive.ts` (신규): 비교 페이지에 있던 도착 판정 로직을 그대로 옮겨 공유한다.
  - `feedTiming.ts`: `feedCss(ids)`와 `FINAL_TIMING = "b"`를 추가했다. 타이밍 값은 바꾸지 않았다.
  - `r5.css`와 `closing.css`에는 R1–R5 비교 시안 전용 규칙만 남겼다. `/proto/closing`은 `closing-final.css`를 먼저 불러온 뒤 비교 CSS를 불러온다.
  - `portfolio/page.tsx`: `<ClosingSection />`을 Preview 다음에 추가했다. `app/page.tsx`는 주석만 9개 Section으로 고쳤다.
- 공개 번들 확인(Production 빌드):
  - 시안 전환, 타이밍 선택, 확대, 재생, 상태 고정 UI가 들어가지 않았다(`cl-bar`, `다시 재생`, `r5--a/c`, `r5-feed-a/c` 검색 결과 0).
  - `feedTiming.ts`의 타이밍 표 데이터(A, C, 기준 라벨 문자열)는 같은 모듈에 있어 JS에 포함된다. 1 KB 미만이다.
  - 새 이미지 에셋은 없다. 로고는 Cover와 같은 파일이다.
- 통합 중 발견하고 고친 문제:
  - 현상: 화면 높이가 약 633px 미만이면 Closing의 `min-height: 620px` 때문에 Section이 화면보다 커졌다. 그래서 98% 도착 판정이 나지 않아 영수증이 출력되지 않았고, 페이지 끝에 20px 여백이 남았다(1280×600에서 측정).
  - 수정: R5는 `--u`로 화면에 맞춰 축소되므로, 900px 초과 폭에서 R5의 최소 높이를 없앴다. 수정 후 1280×600에서 출력이 완료되고 하단 여백이 0이다.
  - 디자인은 바꾸지 않았다. 검증된 해상도(1920, 1440, 1536×730)의 측정값은 수정 전후가 같다.

## 3. Payment → Closing 실제 전환 측정 (Production 빌드 `/`, 실제 휠 입력, `.qa/portfolio/closing.sh`)

| 항목 | 1920×1080 | 1440×900 | 1536×730 |
|---|---|---|---|
| drive (from → to) | 38045 → 39683 | 32156 → 33522 | 26531 → 27637 |
| 실제 소요 | 1203ms | 1202ms | 1202ms |
| 도착 판정(도착 후) | 2ms | 1ms | 1ms |
| 도착 y = 최대 스크롤 = Closing 상단 | 예 | 예 | 예 |
| 하단 여백 | 0 | 0 | 0 |

- 휠 1회 다음 1.6초 관성(1920): drive는 1번만 일어났다. 도착 후 관성은 흡수됐다.
- Payment 23 → 24 drive 다음 2.4초 관성: 24(y 38045)에서 멈췄고 Closing으로 넘어가지 않았다. 다음 새 제스처 한 번으로 Closing에 도착했다.
- 역방향:
  - 위로 스크롤하면 일반 스크롤로 Annotation 24(y 38045, `e5`)에 정확히 멈췄다.
  - 재진입 시 Closing에 1200ms로 도착했다. 영수증은 `finished@2800` 그대로였고 다시 재생하지 않았다.
- 화면 밖 일시정지: 도착 후 약 0.6초에 위로 벗어났다. 1.5초 동안 `paused@1080`에 머물렀고, 돌아오면 이어서 재생해 `finished@2800`이 됐다.
- 위 방향 취소:
  - 1회차: drive 도중 y 39472에서 취소됐다. 영수증은 시작하지 않았다.
  - 2회차: 취소 시점이 도착 직전이었다(Section 98% 이상 보임). 규칙대로 출력이 시작됐다.
- 키보드: ArrowDown, PageDown, Space 모두 1200ms에 도착했다. 각각 1202 / 1201 / 1202ms였다.
- 화면 높이 1280×600: 1202ms에 도착했고, 출력 완료, 하단 여백 0.
- Live Device 정책: Preview 코드(usePreviewStage, VariantPAY 등)는 수정하지 않았다. 직접 조작, Guide 해제와 복원, Demo 복원 회귀는 아래 6장에서 통과했다.

## 4. Receipt 출력 타이밍 측정 (B, 도착 = 0ms, rAF 프레임 기록)

| | 1920 | 1440×900 | 1536×730 | 직접 도착(`?at=cl`) | 설계값 |
|---|---|---|---|---|---|
| 출력 시작 | 137 | 137 | 136 | 136 | 120 + 첫 이동 |
| 가치 2 전부 노출 | 657 | 657 | 656 | 656 | F2 종료 700 이전 |
| 가치 1 전부 노출 | 921 | 923 | 920 | 919 | F3 종료 980 이전 |
| 감사 첫 노출 | 1824 | 1825 | 1827 | 1822 | F4 중 |
| 감사 전부 노출 | 2038 | 2037 | 2036 | 2036 | F4 종료 2120 이전 |
| 절취선 노출 | 2471 | 2470 | 2470 | 2469 | F5 중 |
| 최종 정지 | 2734 | 2730 | 2723 | 2732 | 2800 (마지막 settle 0.4%는 1px 미만) |

- 출력 순서는 로고 → 가치 2 → 가치 1 → 감사로 맞다. 최종 상태에서 가치와 감사는 모두 1(전부 노출)이다.
- 6차 비교 페이지 측정값(B: 137 / 657 / 921 / 1824 / 2037 / 2471 / 2734)과 ±4ms 안에서 같다.

## 5. Figma 동기화 결과

- 파일: Design Refinement `1cyTMbTVQECCp5zbINgGSu`, 페이지 `95:646`.
- 새 최상위 프레임 `132:774` "09 Closing · Final sync 2026-12-23"을 기존 06 wrapper(`100:659`) 아래에 추가했다.
- 기존 8개 Section과 사용자가 직접 수정한 상세 디자인은 건드리지 않았다.

| 노드 | ID |
|---|---|
| Header | 132:775 |
| Component · Print Slot (664×14, throat 포함) | 132:779 |
| Component · Receipt (종이, 절취선, 감사, 가치, 로고, 말림, 찢긴 끝) | 133:774 |
| **대표 디자인 · Final (1920×1080)** | **133:828** |
| State 1 출력 전 | 133:862 |
| State 2 핵심 가치 출력 완료 | 133:896 |
| State 3 감사 문구 출력 | 133:930 |
| State 4 최종 정지 | 133:964 |
| Interaction specs (5개 카드) | 133:998 |

- 구조:
  - 각 상태 프레임은 Slot과 Receipt 컴포넌트의 인스턴스다. Feed 프레임이 슬롯 선(y 222) 위를 잘라 낸다.
  - 상태 프레임 사이 차이는 Receipt의 y 위치뿐이다: −563.2 / −265.2 / −89.2 / 0. 웹의 상태 고정 값(1350ms, 2230ms)에서 잰 값이다.
  - 텍스트(감사, 가치)는 편집 가능한 Text다. 체크, 말림, 찢긴 끝, 슬롯은 Vector다. 로고는 Cover 페이지의 벡터 로고(`2:116`)를 복제했다.
- 웹과 같게 맞춘 값(1920에서 측정한 값):
  - 슬롯: x 628, y 215, 664×14, radius 7, 그라디언트와 그림자 3개.
  - 종이: 600, top 222. 절취선: y 38, 점선 4/4, 28%.
  - 감사: Black 66/66, −5.2%, #1B1B1B, y 96.
  - 가치: y 272, 행 62. 로고: 80×32.5, multiply.
  - 그림자: feed의 drop-shadow 3개를 Receipt 컴포넌트에 같은 값으로 적용했다.
- 인터랙션 명세 카드에 적은 내용: Payment → Closing 1200ms Sine, 출력 2800ms, Delay 120ms, 구간값, 도착·재진입·화면 밖 규칙, Reduced Motion과 900px 이하 규칙, Figma와 웹의 차이.
- Figma에서 같게 표현할 수 없어 근사한 부분과 그 차이:
  - 가치 문구 굵기: 웹은 600이다. Figma에는 Noto Sans KR SemiBold가 없어 Bold를 썼다.
  - 종이 결: 웹은 SVG feTurbulence 노이즈다. Figma에서는 Noise 효과 4.5%로 근사했다.
  - 말림과 찢긴 끝: 웹은 CSS 3D(rotateX 16° / 28°)다. Figma에서는 1920×1080에서 보이는 투영 형태(사다리꼴과 찢김 경로)를 벡터로 그렸다.
  - 그라디언트: Figma는 투명색 보간 방식이 달라 회색 띠가 생겼다. 투명 정지점을 이웃 색으로 나눠 보정했다.
  - 헤드라인 폭: 렌더링 차이로 Figma가 약 1.7% 좁다(419 → 412px).
  - 웹과 Figma 1920 렌더 비교 이미지: `.qa/figma-sync/closing-end.png`(웹), `.qa/figma-sync/closing-figma-final.png`(Figma).
- 기존 페이지의 "Integration overview · 8 sections" 프레임(`101:844`)은 기존 노드라 그대로 두었다. 9개로 바꿀지는 사용자 결정이 필요하다.

## 6. 기존 8개 Section 회귀 QA (`final-qa2.sh` 전체를 Production 빌드 `/`에서 실행, 결과 `.qa/portfolio/final-qa3-root.txt`)

| 항목 | 결과 |
|---|---|
| 단일 제스처 Section·Stage drive (1920 / 1440×900 / 1536×730) | drive 69회(이전 68회 + Payment → Closing 1회), 실제 1160–1222ms, p50 1202ms, duration 1200 / 1159 / 1202로 이전과 같음 |
| 방문한 Section | cover ~ pv-pay 그리고 closing, 3개 해상도 모두 |
| Preview Annotation | walk에서 활성화된 노트 수 22, 이전 실행과 같음(같은 집계 방식). 5개 Part의 note 요소 24개(Reduced Motion·820 점검 `notes: 24`) |
| `/` vs `/proto/portfolio` | 렌더 서명이 같음(Section별 요소 수 같음, closing:26) |
| Overview Light Reveal, Desk Unit Chart·Count-up, UR VOC Focus, US Graph, Insight Sequenced | walk 단계별 drive와 duration이 이전 실행과 같음(각 Section 내부 연출 hook 수정 없음) |
| Live Device 폰트 | Pretendard, nonPretendard 0 |
| BNB | 넓은 화면 5개 Part의 icon-only(라벨 0)와 활성 상태가 이전과 같다. 820에서 Payment는 BNB가 없다 |
| Guide 해제·복원 | PLP 13 / PDP 16 / Pay 21이 3.3–4.0초 뒤 복원된다(이전과 같음) |
| Reduced Motion 1920 · 820 정적 | Preview 실행 중 애니메이션 0, stage hook 0, overflow 없음. Closing은 `still`이고 애니메이션이 없다 |
| Payment Reduced Motion·통합 rm, heads, use, 820 walk | 이전 결과와 같다. 차이는 Closing 추가분(820 walk에서 2단계 증가)과 빌드 chunk 이름뿐이다 |
| 900px 이하 Closing | 820·390: 정적, 하단 여백 0, overflow 0 |
| 콘솔 오류 · 실패 요청 · 깨진 이미지 · 가로 overflow | 0 / 0 / 0 / 0 (6개 해상도) |
| 비교 경로 `/proto/closing` (r5p.sh) | R5-D 프린터 740×196과 D+ 슬롯 664×14, 상태·재생·흐름 값이 CSS 분리 전과 같음 |

- 사용자 확인 필요(자동화 한계):
  - **실제 트랙패드 관성**: 자동화는 합성 감쇠 휠로만 검증했다.
  - 터치 스크롤: 코드 경로는 기존 Section 규칙과 같지만, 실기기에서 확인하지 않았다.

## 7. Production Build 및 성능 검증

- TypeScript `tsc --noEmit` 통과. ESLint 전체 통과. `next build` 성공(22개 route).
- 같은 PC, 같은 Production 빌드 방식으로 Closing 추가 전(`f909aef`)과 후를 비교했다. 측정 조건: `/`, 1920×1080, 새 브라우저.

| | 추가 전 | 추가 후 |
|---|---|---|
| FCP / LCP | 924 / 1168ms | 968 / 968ms |
| CLS (로드 / walk) | 0 / 0.0326 | 0 / 0.0311 |
| 리소스 수 | 101 | 102 |
| walk 프레임 p50 / p95 / p99 / max | 3.3 / 6.6 / 6.8 / 270ms | 3.3 / 6.6 / 6.8 / 270ms |
| 50ms 초과 / 100ms 초과 프레임 | 13 / 3 | 14 / 6 |
| JS Heap 시작 / walk 끝 / 복귀 | 7.1 / 27.6 / 12.6 MB | 7.2 / 12.3 / 16.9 MB |
| DOM | 2760 | 2790 |
| 콘솔 오류 · 실패 요청 · 깨진 이미지 | 0 · 0 · 0 | 0 · 0 · 0 |

- 번들 증가량(HTML이 참조하는 chunk 합계, gzip): JS +2.5 KB(256.9 → 259.4), CSS +2.0 KB(133.6 → 135.6), HTML +1.6 KB(28.3 → 29.9). 원본 크기 기준 JS +9.0 KB, CSS +6.2 KB, HTML +4.4 KB.
- 100ms 초과 프레임 3 → 6:
  - 이전 측정 기록의 범위(1–8)에 들어간다.
  - 이 중 1개는 Closing 첫 출력이다(아래). 나머지는 실행마다 다른 편차로 추정한다.
- Closing 첫 진입(`.qa/portfolio/clperf.sh`):
  - 새 브라우저 첫 진입: 출력이 시작되는 시점(도착 후 약 170ms)에 227ms 프레임이 1개 생겼다. 그 밖에는 p50 3.3ms, p95 3.5ms다.
  - 같은 브라우저 두 번째 로드와 재진입: 50ms를 넘는 프레임이 0이다.
  - 원인 추정: 종이 결(SVG feTurbulence + 조명 필터)의 첫 래스터화와 drop-shadow 필터, 3D 말림의 GPU 파이프라인 첫 컴파일. 기존 Overview 첫 진입 지연과 같은 성격이다. 원인 분리 실험은 하지 않았다.
  - 지시대로 최적화 실험은 하지 않았다. Overview Known Limitation은 그대로다.

## 8. 이전 배포본과의 성능 비교

| | 배포본(2026-12-21, Vercel, r1 / r2) | 이번 빌드(로컬 Production) |
|---|---|---|
| FCP / LCP | 1100 / 1100 · 960 / 960ms | 968 / 968ms |
| CLS walk | 0.0321 · 0.0312 | 0.0311 |
| walk p50 / p95 | 3.3 / 6.7 · 3.3 / 6.6 | 3.3 / 6.6 |
| walk max | 313 · 287ms (Overview 첫 진입) | 270ms (Overview 첫 진입) |
| Heap 시작 | 7.1 · 6.9 MB | 7.2 MB |

- 서버가 다르다(배포본은 Vercel CDN과 네트워크, 이번은 로컬). 그래서 같은 조건의 증감 비교는 7장의 로컬 A/B가 기준이다.
- 배포본의 CSS 전송량(56 KB)은 CDN 압축값이라 로컬 값과 직접 비교할 수 없다.
- 재배포 후 실제 URL에서 다시 재야 한다.

## 9. Git 상태

- 브랜치 `explore/closing`, 로컬 커밋:
  - `1d4c9c1` feat(portfolio): Section 09 Closing final (R5-D+, timing B 2800ms) as the ninth section
  - 문서 커밋(이 보고서와 SPEC Figma 기록)은 이 커밋 바로 다음이다.
- 보존: `bbcf126`(PDP Cart Icon Figma 동기화 문서)은 main과 이 브랜치의 조상으로 그대로 있다. `explore/closing`의 탐색 커밋 `0926783` … `f909aef`도 그대로다.
- main 병합, Push, 재배포는 하지 않았다. `origin/main`은 이전 배포본과 같다.
- 추적하지 않는 파일: `.qa/closing/r5t.log`(6차 QA 로그). QA 결과 파일은 이전처럼 git-ignore 대상이다.

## 10. 잔여 문제 및 사용자 확인 사항

1. **Closing 첫 진입 지연 1회(227ms, cold)**: Overview와 같은 Known Limitation으로 기록할지 결정이 필요하다. 그 경우 최적화하지 않는다.
2. **실제 트랙패드 관성과 터치**: 실기기에서 Payment 24 → Closing을 확인해야 한다.
3. **Figma "Integration overview · 8 sections"(101:844)**: 9개로 갱신할지 결정이 필요하다(기존 노드라 건드리지 않았다).
4. **Figma 가치 문구 굵기**: Bold로 대체했다. 사용자 PC의 Pretendard처럼 Noto Sans KR SemiBold가 Figma에 추가되면 바꿀 수 있다.
5. 승인 후 진행: main 병합 → Push → Vercel 자동 배포 → 배포 URL에서 final-qa2, closing.sh, perf를 다시 실행.

## 11. 검토 URL

- 로컬 Production(`npx next start -p 3100`, 현재 실행 중):
  - http://localhost:3100/ (9개 Section)
  - http://localhost:3100/proto/portfolio
  - Closing 바로 가기: http://localhost:3100/?at=cl · Payment부터 보기: http://localhost:3100/?at=pv
  - 비교 경로(보존): http://localhost:3100/proto/closing
- 개발 서버로 볼 때는 `npm run dev` 후 http://localhost:3000/ 에서 같은 경로를 쓴다.
- Figma:
  - 대표 디자인: https://www.figma.com/design/1cyTMbTVQECCp5zbINgGSu/?node-id=133-828
  - Closing 전체(컴포넌트, 상태, 명세): https://www.figma.com/design/1cyTMbTVQECCp5zbINgGSu/?node-id=132-774
