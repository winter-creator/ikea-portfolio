# IKEA — UX/UI Redesign Portfolio

**Live**: https://ikea-portfolio.vercel.app

## 1. Project Overview

IKEA 모바일 앱의 **상품 탐색과 구매 경험**을 개선한 UX/UI Redesign 프로젝트를, 스크롤로 읽는 인터랙티브 웹 포트폴리오로 구현한 저장소입니다.

프로젝트 흐름:
1. **리서치**: Desk Research, User Research(VOC), User Survey.
2. **문제 정의**: Insight. UT를 통해 세 가지 솔루션을 도출합니다.
3. **디자인 개선**: To-Be 앱 화면.
4. **구현**: 실제로 조작할 수 있는 Live Device로 결과를 보여 줍니다.

> 이 프로젝트는 개인이 진행한 **독립적인 비공식 리디자인 포트폴리오**입니다. IKEA 및 그 관계사와 무관하며 IKEA의 공식 서비스가 아닙니다.

## 2. Portfolio Structure

한 페이지에서 아래 9개 Section이 실제 화면 순서대로 이어집니다.

| # | Section | 역할 |
|---|---|---|
| 1 | **Cover** | 조립 설명서(Flatpack Route) 콘셉트의 표지. 스크롤에 따라 앱 화면이 조립됩니다. |
| 2 | **App UI Showcase** | 홈 화면을 중심으로 To-Be 화면 7개가 펼쳐지는 Screen Formation. 화면을 클릭하면 Viewer로 크게 볼 수 있습니다. |
| 3 | **Overview** | 프로젝트 과정과 목적을 소개합니다. 스크롤에 연동된 Pendant Lighting이 문단을 차례로 밝힙니다(Light Reveal). |
| 4 | **Desk Research** | Data Narrative 2단계 구성: 핵심 수치(Unit Chart, Count-up) 다음에 IKEA · 오늘의집 서비스 비교. |
| 5 | **User Research** | VOC 12개를 Editorial 형식으로 보여 줍니다. 읽는 위치의 VOC만 강조합니다(Focused Highlight). |
| 6 | **User Survey** | 설문 결과 Dashboard 2단계(상품 탐색 → 구매 과정). 단계 도착 시 그래프 애니메이션이 재생됩니다. |
| 7 | **Insight** | 3가지 솔루션과 사용자 인용(Persona Message)을 단계별로 제시합니다(Sequenced Scroll). |
| 8 | **Preview** | 개선된 앱을 Live Device로 직접 보여 주는 섹션. 5개 Part, Annotation 24개. |
| 9 | **Closing** | 포트폴리오의 마지막 장면. Payment 다음에 영수증이 위에서 아래로 출력되며 핵심 가치 두 줄과 감사 문구(Thank you for your time.)를 남깁니다. |

Preview 5 Parts:

| Part | Annotation | 내용 |
|---|---|---|
| Main home | 01–08 | 히어로 이미지 집중, Thumb Zone CTA, 테마별 콘텐츠 그룹핑, 스와이프 카드, Auto-scroll |
| Category | 09–11 | 상·하위 카테고리 계층(제품 탭), 공간별 쇼핑 사진, 반복 카드 리스트 |
| Product Listing Page | 12–14 | 실제 상품 이미지 카테고리 아이콘, 상품 정보 시퀀스 통일, 카드 내 정보 계층 |
| Product Detail Page | 15–19 | 정보 흐름(주요 정보 → 설명 → 상품평 → 관련 상품), 여백, 사용 모습, 카드형 그룹, 연관 상품 |
| Payment Page | 20–24 | 입력 필드 구분, 핵심 정보만 배치, 일관된 입력 스타일, 가격 가시성, 할인 강조(BNB 없음) |

## 3. Tech Stack

`package.json`과 소스 코드에서 실제로 사용하는 것만 적었습니다.

- **Framework**: Next.js 16.5.1 (App Router, Turbopack, `cacheComponents`), React 19.3.1
- **Language**: TypeScript 5
- **Styling**: CSS. 섹션별 CSS 파일과 Tailwind CSS 4.3.3(`@tailwindcss/turbopack`)을 사용합니다.
- **Fonts**:
  - 포트폴리오 본문: Noto Sans KR (`next/font/google`)
  - Live Device 앱 UI: Pretendard WOFF2, 자체 호스팅 (`next/font/local`)
- **Lint**: ESLint 9 + `eslint-config-next`
- 애니메이션, 스크롤, 차트 라이브러리를 쓰지 않습니다. 모든 인터랙션은 React Hook, CSS, SVG로 직접 구현했습니다.

## 4. Key Features

- **Section · Stage 단위 스크롤 인터랙션**: 새로운 스크롤 제스처 한 번에 다음 섹션 또는 Stage로 이동합니다(1200ms Sine in-out). 반대 방향 입력이 들어오면 이동을 취소합니다.
- **Scroll-linked Pendant Lighting**: Overview의 조명이 스크롤 진행률에 따라 내려옵니다. 조명이 85% 지점에 멈추면 문단이 Light Reveal로 나타납니다.
- **Data Narrative · Graph Animation**:
  - Desk Research: Unit Chart와 수치 Count-up.
  - User Survey: Stage에 도착하면 그래프 애니메이션이 재생됩니다.
- **Editorial Highlight · VOC Focus**: User Research에서 읽고 있는 VOC는 100%, 나머지는 30%로 표시합니다. 왼쪽의 Sticky Index 기준선으로 활성 VOC를 바꿉니다.
- **Sequenced Insight Presentation**: Insight의 각 Stage에서 인용 퇴장, 3D 아이콘 이동, 텍스트, 인용 등장이 순서대로 진행됩니다.
- **Interactive Live Device**: Preview의 앱 화면은 이미지가 아닙니다. 탭, 스크롤, 휠, 수량 변경, 메뉴를 실제로 조작할 수 있습니다.
- **Preview Annotation 24개**: Sticky Rail의 설명과 기기 내부 대상을 Callout 선으로 연결하고, 각 Annotation마다 Live Demo를 재생합니다.
- **Receipt Closing**: Payment Annotation 24에서 스크롤 한 번이면 Closing으로 이동합니다(1200ms Sine). 도착한 뒤 영수증이 2800ms 동안 멈췄다 나아가며 출력됩니다(출력 시작 Delay 120ms). 순서는 핵심 가치, 감사 문구입니다. 출력이 끝나면 최종 화면에 멈추고, 다시 들어와도 반복 재생하지 않습니다. 출력 중 화면을 벗어나면 일시정지하고 돌아오면 이어서 재생합니다.
- **사용자 직접 조작 · Demo 복원**: 사용자가 기기를 직접 조작하면 Demo와 Guide를 멈춥니다. 마지막 입력 후 3초가 지나면 Demo가 현재 단계 위치에서 다시 시작됩니다.

## 5. Performance & Accessibility

- **WOFF2 Font Optimization**: Pretendard 4종(400/500/600/700)을 OTF에서 WOFF2로 변환했습니다(6.32 MB → 3.23 MB, −49%). Subset 없이 전체 글리프(한글 11,172자 포함)를 유지했습니다.
- **Offscreen Animation Pause**: 화면 밖에 있는 반복 CSS 애니메이션은 IntersectionObserver로 멈춥니다.
- **Reduced Motion**: `prefers-reduced-motion`에서는 자동 이동, Demo, 움직임을 끄고 정적 상태로 보여 줍니다.
- **900px 이하 Static Preview**: Preview의 모든 Part를 한 열의 정적 레이아웃으로 보여 줍니다. Stage 이동, 자동 Demo, 선 애니메이션이 없습니다. 앱은 계속 직접 조작할 수 있습니다. Closing은 Reduced Motion과 900px 이하에서 출력 애니메이션 없이 최종 정지 화면으로 보입니다.
- **Production QA · 성능 측정**:
  - 측정 조건:
    - 대상: Production URL(https://ikea-portfolio.vercel.app, Vercel CDN)
    - 측정 PC: Windows 11, Headless Chrome, 1920×1080
    - 실행마다 새 브라우저 프로필(cold cache), 2회 측정, 2026-12-23 (9개 Section 배포 기준)
  - 측정 PC 1대의 개별 결과이며 실제 사용자 전체의 성능을 뜻하지 않습니다.

  | 지표 | 결과 (2회) |
  |---|---|
  | FCP | 960 / 960 ms |
  | LCP | 960 / 1,072 ms (이미지) |
  | CLS | 로드 0, 전체 스크롤 0.035 / 0.034 |
  | 프레임 p95 (전체 스크롤) | 6.7 / 6.7 ms |
  | LoAF blocking | 0 ms |
  | 요청 | 102개 (폰트 3.5 MB, 이미지 1.07 MB, JS 224 KB, CSS 59 KB 전송) |
  | 콘솔 오류 · 실패 요청 | 0 · 0 |

- **Known Limitation**: 새 브라우저 프로필로 Overview에 처음 들어갈 때 큰 프레임 지연이 1회 생깁니다(배포 환경 274 / 277 ms).
  - 원인: GPU Shader 최초 컴파일.
  - 같은 브라우저에서 다시 들어가면 50 ms를 넘는 프레임이 없습니다.
  - 확정 디자인을 유지하려고 현재 상태로 둡니다.
- **Known Limitation (Closing)**: 새 브라우저 프로필로 Closing에 처음 들어가면 영수증 출력이 시작될 때 큰 프레임 지연이 1회 생깁니다(로컬 Production 227 ms, 배포 환경 233 ms).
  - 원인(추정): 종이 질감 필터, 그림자, 3D 말림의 최초 렌더링 비용.
  - 같은 브라우저에서 다시 들어가면 50 ms를 넘는 프레임이 없습니다.
  - 확정 디자인과 렌더링 방식을 유지하려고 현재 상태로 둡니다(사용자 결정 2026-12-23).

## 6. Getting Started

**요구 환경**: Node.js 20.9 이상(Next.js 16 요구 사항, 개발 환경 Node 24.11.0), npm

```bash
# 패키지 설치
npm ci

# 개발 서버
npm run dev          # http://localhost:3000

# Production Build 및 실행
npm run build
npm run start        # http://localhost:3000

# 정적 검사
npx tsc --noEmit
npm run lint
```

**로컬 접속 경로**:
- `/`: 포트폴리오(9개 Section) 공개 경로
- `/proto/portfolio`: 같은 포트폴리오의 개발·회귀 확인용 경로(`noindex`)
- `/proto/*`: 섹션별 개발 및 비교 경로(`noindex`)

## 7. Project Structure

```
app/
├─ layout.tsx              # 사이트 Metadata (title, description, Open Graph, canonical, viewport)
├─ site.ts                 # 사이트 Title · Description · Production URL 공통 상수
├─ page.tsx                # "/" : 포트폴리오를 직접 렌더링 (redirect 없음)
├─ icon.svg · favicon.ico · apple-icon.png · opengraph-image.png
└─ proto/
   ├─ layout.tsx           # 포트폴리오 Layout (Noto Sans KR, Pretendard, 공통 CSS)
   ├─ portfolio/           # 9개 Section 조합 페이지, OffscreenPause
   ├─ _app/                # Live Device 앱 공통 컴포넌트·데이터, Pretendard 폰트와 NOTICE
   ├─ hybrid/              # Cover
   ├─ showcase/            # Showcase → Insight 연결(ShowcaseClient), Overview, Desk Research
   ├─ user-research/ · user-survey/ · insight/
   ├─ preview/             # Preview 5 Parts (category · plp · pdp · pay · refinement), SPEC.md
   ├─ closing/             # Closing: ClosingSection(최종) + closing-final.css, /proto/closing 시안 비교 경로
   └─ overview/ · desk-research/ · live/   # 섹션별 비교·회귀 확인 경로
public/                    # 섹션별 이미지 Assets (figma, overview, insight, preview …)
.qa/                       # 브라우저 QA 스크립트 (run.sh로만 실행, 저부하 정책은 .qa/README.md 참고)
```

## 8. Deployment

- 현재 상태: **배포 완료** (Vercel Production, 2026-12-21)
- Production URL: https://ikea-portfolio.vercel.app
- Repository: https://github.com/winter-creator/ikea-portfolio
- 배포 방식: Vercel GitHub 연동. `main` 브랜치에 Push하면 Production에 자동 배포됩니다.
  - 빌드 명령: `npm run build`
  - 환경 변수: 없음
- Metadata: `metadataBase`, canonical(`/`), `og:url`은 Production 도메인 기준입니다(`app/site.ts`).
- `/proto/*` 경로는 개발·회귀 확인용이며 `noindex`입니다.

## 9. Disclaimer

- 이 저장소는 **IKEA의 공식 서비스가 아닌 독립적인 UX/UI Redesign Portfolio**입니다. IKEA 명칭과 상품 정보는 리디자인 대상을 설명하는 데에만 사용합니다.
- Live Device 안의 **수량 변경, 배송 방법, 결제 기능은 시연용 시뮬레이션**입니다. 실제 주문, 결제, 배송이 일어나지 않고 외부 서비스와도 연결되지 않습니다. 배송 옵션 같은 데이터는 데모용이며 실제 IKEA 서비스 정책이 아닙니다.
- 폰트 라이선스: Pretendard는 SIL Open Font License 1.1을 따릅니다(`app/proto/_app/fonts/NOTICE.md`).
