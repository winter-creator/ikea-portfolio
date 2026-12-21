# IKEA Portfolio — 배포 전 최적화, 프로젝트 정리, Production 검증 (2026-12-21)

- 이전 보고서 백업: `.qa/preview/pay/shots/latest-result-r8.md`
- **실제 배포, 원격 Push, Branch 변경은 하지 않았다.** 사용자 검토를 기다린다.
- 측정 조건 (모두 같음):
  - `next build` + `next start -p 3100`
  - 1920×1080
  - run.sh 1회마다 새 테스트 브라우저 (shader 캐시와 HTTP 캐시가 빈 cold 상태)
  - 이전 라운드와 같은 프로브 `.qa/portfolio/perf.js`

## 1. Overview 렌더링 지연의 실제 원인

Chrome Performance Trace(`.qa/portfolio/ovtrace/`)로 분석했다. trace 원본 JSON은 커밋하지 않았다.

| 구분 | 결과 |
|---|---|
| Main thread (JS·Layout·Paint) | 50 ms 넘는 task 없음 (LoAF blocking 0 ms) |
| 이미지 decode | 원인 아님 (Overview 사진 2장, 88 KB·77 KB, 로드 시 decode 완료) |
| **GPU process** | **Dawn/D3D11 shader 컴파일 (`CompileShaderFXC`)**. 처음 쓰는 그리기 pipeline마다 1회 발생 |

Overview 진입 drive 중 새로 컴파일된 pipeline (trace, 최초 진입):

| Pipeline | 컴파일 | 해당 요소 (추정 포함) |
|---|---|---|
| `RadialGradient4 … SrcOver` | 61 ms | 조명 빛 `.ovp__light` (타원 radial-gradient) |
| `AnalyticRRect + RadialGradient4 … SrcIn` | 138 ms | Light Reveal 단락 mask (`mask-image: radial-gradient`) |
| `ConicalGradient4 … SrcOver` | 82 ms | radial-gradient 변형 (추정: 시작 반경이 있는 mask/빛 gradient) |
| `HWYUVImage …` | 19 ms | 이미지 그리기 |

- raster flush가 컴파일을 기다린 시간은 합계 약 317 ms(64·21·144·88). 이것이 rAF 기준 230–247 ms 프레임으로 나타난다.
- **최초 진입에만 발생한다.**
  - 같은 브라우저에서 재진입: 50 ms 넘는 프레임 0회 (측정 6회 모두).
  - 같은 브라우저에서 새로고침 후 재방문: 0회.
- 원인은 브라우저 shader 캐시가 비어 있는 상태다. Windows Chrome의 Graphite/Dawn 경로에서 발생한다. Mac 등 다른 GPU 경로에서는 크기가 다를 수 있다(추정, 미측정).

### 시도한 최적화와 판단

| 시도 | 최초 진입 최대 프레임 |
|---|---|
| 기준 (변경 없음) | 240, 247, 233, 243, 230 ms |
| 빛 gradient만 미리 그리기 | 173, 213 ms |
| mask만 미리 그리기 | 170 ms |
| 빛 + mask 사본 미리 그리기 (opacity 0.01 상자) | 183, 210 ms |

- 미리 그리기로는 일부만 줄고 없어지지 않았다.
  - pipeline key는 실제 그리기 조건(rrect 경계, mask 합성, layer)까지 같아야 맞는다. 정확히 맞추려면 화면에 실제로 보이는 그리기가 필요하다.
  - 이는 "시각적 차이 없음" 조건과 맞지 않는다.
- 조명 형태, 폭 88px, Light Reveal, 85% 종료 지점, 1200ms Sine은 바꿀 수 없다. 그래서 gradient와 mask 자체를 바꾸는 방법도 제외했다.
- **결론: Overview 코드는 변경하지 않았다.** 지침의 "무리하게 변경하지 말고 원인과 측정 결과를 보고"에 따른 것이다. 실험 스크립트(`warm.js`, `warm2.js`)는 QA 폴더에만 있다.

## 2. 최적화 전후 성능 비교 (prod, 1920, cold)

| 지표 | 이전 라운드 시작 | 이전 라운드 종료 | 이번 `/proto/portfolio` | 이번 `/` |
|---|---|---|---|---|
| FCP / LCP | 972 / 1156 ms | 920 / 1116 | 844 / 844 | 832 / 832 |
| CLS 로드 / walk | 0 / 0.031 | 0 / 0.030 | 0 / 0.029 | 0 / 0.030 |
| 요청 수 | 101 | 100 | 99 | 99 |
| 폰트 | 24개 3,545 KB | 22개 3,493 KB | 22개 3,493 KB | 22개 3,493 KB |
| JS / CSS / 이미지 전송 | 212 / 134 / 1,065 KB | 212 / 133 / 1,065 | 211 / 132 / 1,065 | 211 / 132 / 1,065 |
| 실패 요청 / 깨진 이미지 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| walk 프레임 p50 / p95 / p99 | 3.3 / 6.7 / 10.0 | 3.3 / 6.6 / 6.9 | 3.3 / 3.5 / 6.7 | 3.3 / 3.5 / 6.7 |
| 50 ms 넘는 프레임 / 100 ms 넘는 프레임 | 11 / 4 | 11 / 6 | 11 / 3 | 11 / 1 |
| LoAF blocking | 0 | 0 | 0 | 0 |
| Overview 최초 진입 / 재진입 | — | — | 233–247 / 0 ms | 230–243 / 0 ms |
| JS heap 시작 → 끝 → 복귀 | 6.9 → 27.0 → 13.5 MB | 7.2 → 30.9 → 16.0 | 6.9 → 34.8 → 15.7 | 6.9 → 24.9 → 12.9 |
| DOM (walk 전 = 후) | 2,731 | 2,732 | 2,753 | 2,755 |
| Payment에 머무를 때 실행 중 애니메이션 | 8 | 0 | 0 | 0 |

- 이번 라운드에는 성능 코드 변경이 없다. 차이는 Geist 제거 전후(이전 라운드)와 1회 측정 오차다. FCP와 p95 개선은 효과로 주장하지 않는다.
- 50 ms 넘는 프레임 11회는 모두 cold 상태에서 섹션을 처음 진입할 때 나온다: Cover 2–3회, Showcase 1회, Overview 2회, Preview Part 진입. 같은 원리(최초 shader 컴파일)로 추정한다. Overview 외 섹션은 trace하지 않았다.
- heap은 끝까지 갔다 돌아오면 줄어든다(누수 패턴 없음). 회차 간 차이는 GC 시점 차이다.
- DOM +22는 root/proto metadata 태그(`<head>`)와 이번 빌드의 head 차이다(본문 섹션 수 동일).

## 3. 리소스 및 폰트 검토

- **Pretendard**: WOFF2 전체 글리프 4종(400/500/600/700, 약 3.1 MB)을 그대로 유지했다. Subset하지 않았다.
  - Live Device 7개 화면의 비-Pretendard 텍스트는 0이고, 4개 weight 모두 loaded.
- **폰트 요청 22개, 중복 없음**:
  - Pretendard 4개.
  - Noto Sans KR은 `unicode-range` 조각 중 실제 사용하는 18개만 받는다. 선언된 face 수가 많아도 쓰지 않는 조각은 요청하지 않는다.
  - Geist는 0개 (starter page를 제거해 어느 route도 쓰지 않음).
- **SVG 중복 요청 4건의 원인**:
  - Preview BNB 아이콘은 활성 색을 바꾸려고 같은 SVG를 `<img src>`(레이아웃 박스)와 CSS `mask: url()`(색 채우기)로 두 번 참조한다.
  - CSS mask는 CORS 모드로 요청하므로 별도 요청이 생긴다.
  - 실측: 첫 요청만 본문을 받고(1.0–1.2 KB), 두 번째는 재검증 응답(약 300 B, 200)이다. 아이콘 4개 합계 약 1.2 KB.
  - 제거하려면 공용 `IkeaHomeApp` 탭 마크업을 바꿔야 한다(Cover와 다른 섹션도 사용). 시각 차이 없이 이득이 1 KB 수준이라 **변경하지 않았다.**
- **OffscreenPause 유지 확인**:
  - 최상단: Insight 일시정지.
  - Payment: Cover와 Insight 일시정지, 2.5 s 후 실행 중 애니메이션 0.
- **사용하지 않는 에셋**: `public/figma/s7-*.png` 7개(약 10 MB)는 앱과 QA 스크립트 어디에서도 참조하지 않는다. 파일은 그대로 두고 git에서만 제외했다. 나머지 public 에셋은 동적 경로(`sub-${k}` 등)를 포함해 모두 사용 중이다.

## 4. 루트 경로 적용 결과

- `app/page.tsx`가 `ProtoLayout`과 `/proto/portfolio`의 page 컴포넌트를 import해 **직접 렌더링**한다. redirect는 없고 구현 코드를 복제하지 않았다.
- `/`와 `/proto/portfolio` 비교 (1920):

| 항목 | `/` | `/proto/portfolio` |
|---|---|---|
| 섹션별 DOM 수 | cover 427 · showcase 23 · overview 24 · desk 181 · ur 71 · us 157 · insight 71 · preview 1716 | 동일 |
| 폰트 | Cover 제목 Noto Sans KR 900/80px, Preview 본문 Noto 500/16, 앱 텍스트 Pretendard, Overview 본문 Noto 500/16 | 동일 |
| wrapper | `.proto` + 폰트 변수 2개, lang ko, body 바로 아래 | 동일 |
| stylesheet 수 | 7 | 7 |
| walk (3 viewport) | drive 69, hook 1200–1229 ms, 주석 24 | 이전 라운드와 같은 값 |

- `/proto/*` 개발·테스트 route는 그대로 두고 `noindex, nofollow`만 추가했다. 공개 URL `/`와 내용이 중복되므로 검색 노출을 막는다.
- 제거한 것:
  - Next starter page(`app/page.tsx` 기존 내용).
  - starter 에셋 `public/{file,globe,next,vercel,window}.svg`.
  - 기본 `app/favicon.ico` (Vercel 로고).

## 5. Metadata 적용 항목 및 미확정 항목

| 항목 | 적용값 |
|---|---|
| Title | `IKEA — UX/UI Redesign Portfolio` |
| Description | 사용자 조사를 바탕으로 IKEA 모바일 앱의 상품 탐색과 구매 경험을 개선한 UX/UI 리디자인 포트폴리오입니다. 개인 포트폴리오 프로젝트이며 IKEA의 공식 서비스가 아닙니다. |
| OG / Twitter | og:title·description·image(1600×840, alt)·site_name·locale ko_KR, `summary_large_image` |
| OG Image | 확정 Cover 화면 정지 상태 캡처 (`app/opengraph-image.png`) |
| Favicon | `app/icon.svg` + `app/apple-icon.png`(180). Cover 확정 토큰(노랑 #ffdb00, route line 파랑 #0058a3, route line 형태)으로 구성 |
| Viewport | `width=device-width, initial-scale=1`, theme-color #ffffff |
| 기타 | `html lang="ko"`, robots `index, follow`(`/proto/*`는 noindex), 전화번호 자동 링크 끔 |

공식 서비스로 오인될 만한 표현은 쓰지 않았다. Description에 "공식 서비스가 아님"을 명시했다.

**미확정 및 확인 필요**
- **배포 도메인 미정** → `metadataBase`와 canonical을 설정하지 않았다.
  - 지금 og:image 절대 URL은 `http://localhost:3000` 기준이다(빌드 경고 1건).
  - Vercel에서는 Next가 배포 URL로 대체한다(추정, 문서 기준). 도메인을 정하면 `metadataBase`를 설정해야 한다.
- **Favicon 디자인**은 Figma에 없는 새 조합이다(확정 토큰과 Cover 형태만 사용). 사용자 확인이 필요하다.
- **OG 이미지에 IKEA 로고가 포함**된다(확정 Cover 화면 그대로). 제목에 "리디자인"이 있고 description에 비공식임을 명시했지만, 노출 방식은 사용자가 판단해야 한다.
- `/favicon.ico` 요청은 404다. 브라우저는 `<link rel=icon>`(icon.svg)을 사용한다. 콘솔 오류 0 확인.
- Preview 내부 수량, 배송 방법, 결제는 기존 로컬 시뮬레이션 범위 그대로다. 네트워크 요청 0을 확인했다.

## 6. Git 커밋 결과

- `.gitignore` 추가 항목:
  - `.qa`의 png/jpg/webp/txt/html/`out/`, 임시 `.final-tmp.sh`
  - 루트의 임시 png
  - `public/figma/s7-*.png`
  - 기존 항목 유지: `node_modules`, `.next`, `.env*`, `*.tsbuildinfo`, `.vercel` 등
- 민감 정보 검사:
  - API Key, Token, Authorization 헤더, Private Key, 개인 이메일 패턴 → 검출 0.
  - Figma 관련 파일에는 fileKey와 node id만 있고 인증 정보는 없다.
  - 프로젝트 안에 `.mcp.json`과 `.claude/`는 없다.
- 커밋: `086d1f0` — 아래 "커밋 기록" 참고 (main, 첫 커밋, Push 안 함).

## 7. 전체 Production QA 결과 (`/`, prod :3100)

`bash .qa/run.sh .qa/portfolio/final-qa2.sh http://localhost:3100 /` 원본: `.qa/portfolio/final-qa2-root.txt` (git 제외, 로컬 보관).

| 검사 | 결과 |
|---|---|
| TypeScript / ESLint / Build | 통과 / 통과 / 성공 (20 route 모두 Static, metadataBase 경고 1건만) |
| Root 렌더링, 기존 Prototype route | `/` 200. `/proto/portfolio`·`/proto/preview` 정상 (walk·probe 통과) |
| Metadata | 위 5장 항목 모두 DOM에서 확인 (6개 viewport) |
| 콘솔 오류 / 실패 요청 / 깨진 이미지 | 0 / 0 / 0 |
| 가로 overflow | 0 (1920, 1440, 1536×730, 820, 390) |
| 8 섹션 정·역방향 walk | 3 viewport 각각 drive 69, 실측 1200–1229 ms, 단축 drive는 기존과 동일(1159–1198) |
| 단일 제스처 = 1 stage | 위 walk에서 stage 건너뛰기 없음 |
| Preview 5 Part, 주석 24 | 24/24 (3 viewport, RM, 820) |
| Live Device 직접 조작 | PDP 18·19 직접 스크롤 → demo 복귀 시 1134로 복귀(25px 튐 없음). 배송 메뉴는 실제 키 입력으로 확인: ArrowDown 순환, Enter 선택, 메뉴 닫힘, 포커스 복귀, Esc와 바깥 탭으로 닫힘, 금액 불변, 네트워크 0 |
| Guide 해제·복원 | PLP 13, PDP 16, Payment 21 복원 (3.3–4.0 s) |
| BNB | Preview 앱 모두 icon-only(보이는 라벨 0), 활성 탭 #0088FF. Payment는 BNB 없음(rmint 3 viewport `bnb:false`, 820 `noBNB`) |
| ≤900 정적 화면 | 820: flat 4 Part, 애니메이션 0, 주석 24, stage drive 없음 |
| Reduced Motion | 1920: 실행 중 애니메이션 0. rail 16 stage 즉시 최종 상태 16/16. Payment RM 3 viewport 애니메이션 0 |
| Offscreen Animation 중지 | 위 3장 참고 |
| Part Head 줄 수 (1920, Figma 기준) | Category 2·2, PLP 2·1, PDP 2·2, Payment 2, Main 2 — 차이 없음 |

참고: 기존 `use.js`의 배송 메뉴 검사가 `afterDown`을 body로 보고했다. 이는 step 22 demo가 진행 중일 때 합성 이벤트를 보낸 탓이다. `/proto/preview`에서도 같은 값이 나와 이번 변경 때문이 아니다. 실제 입력 검사(`.qa/portfolio/shipkey.sh`)로 정상 동작을 확인했다.

## 8. QA 리소스 사용량 및 프로세스 정리

- 모든 브라우저 QA는 `.qa/run.sh`로 순차 실행했다. 동시 테스트 브라우저는 최대 1개, 병렬 실행은 없었다.
- 실행 전후 `status.sh`: 매번 `instances 0 / processes 0 / 0 MB`. 사용자 Chrome은 건드리지 않았다.
- cold 측정(perf 2회, Overview 진입 실험 9회)은 비교 조건을 맞추려고 run.sh를 실행마다 새로 띄웠다.
- 직접 띄운 prod 서버(`next start -p 3100`)는 작업 ID로 종료했다. 3100 LISTEN 없음 확인.
- 사용자의 dev 서버(:3000)는 건드리지 않았다.

## 9. 잔여 문제 및 배포 전 추가 확인 사항

1. Overview 최초 진입 약 240 ms 프레임 1회 (cold shader 캐시, 1장). 디자인을 유지하면 해결이 어렵다. 다른 섹션 첫 진입의 50–100 ms 프레임도 같은 계열로 추정한다.
2. 배포 도메인을 정하면 `metadataBase`(og:image 절대 URL)와 canonical을 설정해야 한다.
3. Favicon 디자인과 OG 이미지(IKEA 로고 포함)는 사용자 확인이 필요하다.
4. 배포 후 실제 URL에서 `final-qa2.sh <URL> /`와 cold perf를 다시 실행해야 한다.
5. 이전부터 남은 항목(이번 범위 아님): User Research와 User Survey의 inactive 30% WCAG AA 미달(사용자 승인 사항).
6. README.md는 Next starter 문서 그대로다. 정리 여부는 사용자가 결정한다.

## 10. 검토 가능한 localhost URL

- 개발 서버(:3000, 사용자 실행 중):
  - `http://localhost:3000/` — 최종 포트폴리오 (루트)
  - `http://localhost:3000/proto/portfolio` — 같은 화면 (개발 경로, noindex)
  - `http://localhost:3000/proto/preview` — Preview 단독
- Production으로 보려면: `npm run build && npx next start -p 3100` → `http://localhost:3100/`

## 커밋 기록
- 작업 커밋: `086d1f081ed07c8b9ecff8297d6ca41d7eb98adc` (main, 첫 커밋, 578 files, Push 안 함)
- 이 hash 기록은 후속 docs 커밋 1건으로 추가됨
