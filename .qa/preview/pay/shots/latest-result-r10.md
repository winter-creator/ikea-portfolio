# IKEA Portfolio — 배포 직전 잔여 사항 정리 (2026-12-21)

## 범위
- 이번 작업은 배포 직전의 잔여 사항만 정리했습니다. 디자인, 인터랙션, Figma는 변경하지 않았습니다.
- 확인한 근거 문서: SPEC.md(P0–P16), CLAUDE.md, 이전 latest-result.md, 결정 기록.
  - 이전 latest-result.md는 `.qa/preview/pay/shots/latest-result-r9.md`에 보관했습니다.
  - 결정 기록은 프로젝트 memory의 portfolio-design-decisions에 있습니다. 레포에는 `decisions.md` 파일이 없습니다.
- 측정 환경:
  - 로컬 Production 서버: `next start -p 3100`.
  - Headless Chrome(agent-browser)을 `.qa/run.sh`로 실행. 실행마다 새 브라우저 프로필(cold).
  - Windows 11.

## 1. Overview 현재 상태 유지 확인
- Overview 코드와 디자인은 변경하지 않았습니다. 추가 최적화 실험도 하지 않았습니다.
  - Photorealistic Pendant Lighting, Light Reveal, 조명 폭 88px, 85% 지점 종료, 1200ms Sine을 그대로 유지합니다.
- **Known Limitation**: 새 브라우저 프로필로 처음 진입할 때 230–247 ms 프레임 1회가 생깁니다(이전 라운드 5회 측정).
  - 원인: GPU Shader 최초 컴파일(Dawn/D3D11 FXC). 대상은 radial-gradient 조명과 Light Reveal mask pipeline입니다.
  - 재진입 시 50 ms를 넘는 프레임은 0입니다(6회 측정).
- 이번 cold walk(2회)에서도 같은 형태가 나타났습니다. max 283 ms, LoAF blocking 0 ms, script 귀속 없음.
- **실제 배포 환경에서 다시 검증할 항목**으로 분류했습니다. 배포 URL에서 `.qa/portfolio/ovtrace/ovwarm.sh <URL> … /`로 최초 진입과 재진입을 측정합니다.
- SPEC.md P17에 기록했습니다.

## 2. Favicon 호환성 보완 결과
- `app/icon.svg`의 디자인을 최종안으로 사용했습니다. 형태, 색, 비율은 바꾸지 않았습니다.
- `app/favicon.ico`를 새로 만들었습니다.
  - 같은 SVG를 16, 32, 48 px PNG로 렌더링해 ICO 컨테이너 하나에 담았습니다. 3 frame, 32bpp, 1,474 B.
  - 생성 도구: node_modules에 이미 있는 sharp(Next 의존성). **새 패키지는 설치하지 않았습니다.**
  - 생성 스크립트는 일회성이라 레포에 넣지 않았습니다.
- 기존 SVG favicon과 Apple Touch Icon(180)은 그대로 유지했습니다.
- **중복과 충돌 점검**:
  - `metadata`에 `icons` 필드가 없어서 파일 기반 icon만 사용됩니다. `public/`에도 favicon이 없습니다.
  - head에는 icon 3종이 각각 1개씩만 출력됩니다.
    - `favicon.ico`: sizes 48x48, image/x-icon
    - `icon.svg`: sizes any
    - `apple-touch-icon`: 180x180
  - `/`와 `/proto/portfolio`의 출력이 같습니다.
- **HTTP 응답**:

  | 경로 | 상태 | Content-Type | 크기 |
  |---|---|---|---|
  | `/favicon.ico` | 200 | image/x-icon | 1,474 B |
  | `/icon.svg` | 200 | image/svg+xml | 329 B |
  | `/apple-icon.png` | 200 | image/png | 1,170 B |

- **브라우저 확인**(Chrome):
  - ICO가 48×48로 decode됩니다.
  - 16px로 그렸을 때 노랑 255,219,0과 파랑 픽셀이 나타납니다.
  - 16, 32, 48 px ICO와 SVG, apple icon을 함께 렌더링해 같은 디자인인지 비교했습니다.
- **한계**: Headless Chrome에는 탭 UI가 없습니다. 그래서 실제 탭 표시는 decode와 렌더링으로 대신 확인했습니다. 실제 탭 표시는 배포 후 일반 브라우저에서 눈으로 확인해야 합니다.

## 3. Open Graph 및 Metadata 검증 결과
- 출력값은 Production HTML과 Chrome DOM 양쪽에서 확인했습니다.
  - title: 「IKEA — UX/UI Redesign Portfolio」. `lang="ko"`.
  - description, og:description, twitter:description: 「…UX/UI 리디자인 포트폴리오입니다. 개인 포트폴리오 프로젝트이며 IKEA의 공식 서비스가 아닙니다.」
  - og:title, og:site_name: 확정 Title과 같습니다. og:type website, og:locale ko_KR.
  - og:image, twitter:image: `/opengraph-image.png`, 1600×840, image/png, 179,680 B, HTTP 200, Chrome decode 정상. alt가 있습니다.
  - twitter:card: summary_large_image.
  - robots: `/`는 index, follow. `/proto/*`는 noindex, nofollow.
  - viewport: width=device-width, initial-scale=1. theme-color #ffffff.
- OG 이미지는 확정된 Cover 캡처(1600×840)를 그대로 사용했습니다. 새 디자인은 없습니다.
- **배포 후 추가할 Metadata**:
  1. `metadataBase`(배포 도메인)를 설정합니다. 현재 og:image와 twitter:image의 절대 URL이 `http://localhost:3000`으로 출력됩니다. 빌드 경고 1건이 이 때문입니다.
     - 추정: Vercel에서는 Next가 배포 URL 환경변수로 대체 주소를 잡습니다. 그래도 명시적으로 설정하는 것을 권장합니다.
  2. `alternates.canonical`을 `/`로 지정합니다.
  3. `og:url`을 설정합니다(metadataBase를 설정하면 `openGraph.url: "/"`).
  4. (선택) `robots.txt`, `sitemap.xml`을 추가합니다.
  5. 실제 공유 미리보기를 검증합니다(카카오톡, Slack, X 등).

## 4. README 작성 결과
- Next starter README를 프로젝트 README로 교체했습니다.
  - 한국어로 썼고, Section 이름과 기술 용어는 영문을 유지했습니다.
- 구성: 1 Overview / 2 Structure / 3 Tech Stack / 4 Key Features / 5 Performance & Accessibility / 6 Getting Started / 7 Project Structure / 8 Deployment / 9 Disclaimer.
- 근거:
  - 8개 Section의 역할은 SPEC과 결정 기록을 따랐습니다.
  - Preview Annotation 요약은 `preview-data.ts` 원문을 줄였습니다.
  - Tech Stack은 `package.json`과 import 기준으로 작성했습니다.
  - Node ≥20.9는 Next 16 engines 값입니다.
- 성능 수치는 이번 측정값만 사용했고 측정 환경을 함께 적었습니다.
- 다음은 확인되지 않은 정보여서 넣지 않았습니다: 기간, 인원, 역할, 성과 수치, 프로젝트 라이선스.
  - 폰트 라이선스(OFL)만 기존 NOTICE를 참조해 적었습니다.
- 명령어 유효성:
  - `npx tsc --noEmit`, `npm run lint`, `npm run build`, `next start`를 실제로 실행해 확인했습니다.
  - `npm ci`는 package-lock.json이 있어서 사용할 수 있습니다. 설치 상태를 바꾸지 않으려고 이번에 다시 실행하지는 않았습니다.

## 5. Git Commit Hash 및 Working Tree 상태
- 기존 커밋 `086d1f0`, `a99c664`는 그대로 두었습니다. Push, Branch 변경, Reset을 하지 않았습니다.
- 이번 커밋: 하단 「커밋 기록」에 적었습니다.
- 커밋 대상:
  - `app/favicon.ico`, `README.md`, `latest-result.md`, `app/proto/preview/SPEC.md`(P17), `.qa/portfolio/meta/icons.{js,sh}`.
  - 이전 보고서 백업 `latest-result-r9.md`. 기존 r1–r8이 추적 중이어서 같은 방식으로 넣었습니다.
- 제외 확인(.gitignore): QA 스크린샷(`icons-tab.png`), 측정 로그(`perf-prod-root-r2/r3.txt`, `root-r2.txt`).
- 민감 정보 점검: 추적 파일과 커밋 diff 전체를 검사했고 실제 비밀값은 0건입니다. 패턴에 걸린 1건은 이 보고서에 적은 패턴 이름 자체입니다.
  - 검사 패턴: API Key, Token, figd_, sk-, ghp_, AKIA, private key, password, authorization, 사용자 이메일.
  - Figma MCP 설정 파일(`.mcp.json`, `.claude/`)은 프로젝트에 없습니다.
  - 실제 값은 기록하지 않았습니다.

## 6. Production Build 및 QA 결과

| 검사 | 결과 |
|---|---|
| TypeScript (`tsc --noEmit`) | 통과 |
| ESLint | 통과 (0 문제) |
| Production Build | 성공. 21 static page. 경고 1건은 metadataBase이며 의도된 것 |
| `/` 직접 렌더링 | 200. 8 Section DOM이 `/proto/portfolio`와 같음 (cover 427 · showcase 23 · overview 24 · desk 181 · ur 71 · us 157 · insight 71 · preview 1716), 폰트와 CSS 7개 같음 |
| `/proto/portfolio` | 200, noindex |
| 가로 overflow | 0 (1920, 1440, 1536×730, 820, 390) |
| BNB | icon-only, 활성 #0088FF. Payment에는 BNB 없음 |
| favicon.ico, SVG, Apple Icon | 200, Chrome decode 정상 (2절) |
| OG Metadata, 이미지 | 정상 (3절) |
| Console Error | 0 (icons, perf ×2, root 실행) |
| Failed Request, Broken Image | 0, 0 |
| Git Working Tree | 커밋 후 clean |

- 이번 변경은 head와 정적 파일뿐입니다. 그래서 전체 인터랙션 회귀(walk, RM, 820, Guide 등)는 반복하지 않았습니다. 결과는 이전 라운드와 같습니다.

## 7. FCP · LCP · CLS 측정 결과 (`/`, 1920×1080, cold)

| 실행 | FCP | LCP (요소) | CLS 로드 | CLS walk |
|---|---|---|---|---|
| r2 | 896 ms | 896 ms (IMG) | 0 | 0.0344 |
| r3 | 948 ms | 948 ms (IMG) | 0 | 0.0327 |
| 이전 라운드 | 832 ms | 832 ms | 0 | 0.0303 |

- LCP는 이미지이고 FCP와 같은 프레임에서 잡힙니다. 그 뒤에 더 큰 콘텐츠가 그려지지 않습니다.
- 요청 99개, 폰트 22개 3,493 KB, JS 211 KB, CSS 132 KB, 이미지 1,065 KB. 이전 라운드와 같습니다. favicon.ico는 head link이므로 이 목록에 들어가지 않습니다.
- FCP가 50–110 ms 늘어난 이유는 측정 PC의 부하로 추정합니다. 측정 시작 시 CPU 47%였고, 리소스 구성은 바뀌지 않았습니다. 실제 배포 환경에서 다시 측정해야 합니다.
- walk: p95 6.6 ms, 50 ms 초과 13회(Overview 등 최초 진입 shader), LoAF blocking 0.

## 8. QA 리소스 관리 결과
- 모든 브라우저 QA는 `.qa/run.sh`로 순차 4회 실행했습니다(icons ×2, perf ×2, root ×1). 병렬 실행은 없었습니다.
- `status.sh` 결과: 시작 전 test chrome 0, 종료 후 0, agent-browser daemon 0. 사용자 Chrome은 건드리지 않았습니다.
- 직접 띄운 prod 서버(:3100)를 종료했고 응답이 없는 것을 확인했습니다.

## 9. 배포 전 잔여 사항
- Overview 최초 진입 shader 지연(Known Limitation). 배포 환경에서 다시 측정합니다.
- metadataBase, canonical, og:url은 도메인이 정해진 뒤 설정합니다(3절).
- 실제 탭의 favicon과 SNS 공유 미리보기는 배포 후 눈으로 확인합니다.
- 범위 밖 발견 사항(수정하지 않음):
  - `/proto/portfolio`(noindex)의 title과 description이 예전 문구입니다.
    - title 「IKEA App Re-design — Portfolio」, description 「Two design directions…」.
    - 공개 경로 `/`에는 영향이 없습니다. 정리할지는 사용자가 결정합니다.
  - `app/globals.css`에 Geist 변수 참조(`--font-geist-*`)가 남아 있습니다. 해당 변수가 정의되지 않아 효과는 없습니다.

## 10. 최종 사용자 검토 URL
- 사용자 dev 서버(:3000):
  - `http://localhost:3000/`
  - `http://localhost:3000/proto/portfolio`
  - `http://localhost:3000/favicon.ico`
  - `http://localhost:3000/opengraph-image.png`
- Production 확인: `npm run build && npx next start -p 3100`을 실행한 뒤 `http://localhost:3100/`를 엽니다.

## 실제 배포 단계 작업 (이번에 진행하지 않음, 사용자 승인 후)
1. 원격 Repository 생성 및 Push(main).
2. Vercel 프로젝트 연결. Framework Next.js, Node 20.9 이상, 빌드 명령 `npm run build`.
3. 배포 도메인 확정.
4. `metadataBase`, `alternates.canonical`, `openGraph.url` 설정 후 다시 빌드.
5. 배포 URL에서 QA:
   - `final-qa2.sh <URL> /`, `perf.sh <URL> 1920 1080 /`, Overview `ovwarm.sh`.
   - favicon과 OG 공유 미리보기.
6. README 「Deployment」에 배포 URL 추가.

## 커밋 기록
- `613dde66263bdc0c7c0544726bfb47aa96a7c4c1` chore: favicon.ico, project README, deploy-ready docs (7 files)
- 이 해시를 기록한 docs 커밋은 `git log -1`로 확인합니다.
- Working tree: 커밋 후 clean. Branch main, Push 안 함.
