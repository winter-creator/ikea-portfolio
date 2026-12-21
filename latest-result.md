# IKEA Portfolio — Section 09 Closing 디자인 탐색 (2026-12-21)

- 이전 보고서(Production 배포, Cart 버튼 Figma 동기화) 백업: `.qa/preview/pay/shots/latest-result-r11.md`
- 상태: 시안 탐색만 했다. 최종 디자인은 아직 정하지 않았다. Figma 시안, Production 반영, Git Push, 재배포는 하지 않았다.
- `/`와 `/proto/portfolio`(확정된 8개 Section)는 그대로다. Closing은 별도 비교 경로에만 있다.

## 시안 검토 URL (localhost)

| 보기 | URL |
|---|---|
| 기본 (C+A Hybrid) | http://localhost:3000/proto/closing |
| A Narrative | http://localhost:3000/proto/closing?v=a |
| B Editorial | http://localhost:3000/proto/closing?v=b |
| C Full Circle | http://localhost:3000/proto/closing?v=c |
| D Product-led | http://localhost:3000/proto/closing?v=d |
| E Conceptual | http://localhost:3000/proto/closing?v=e |
| C+A Hybrid | http://localhost:3000/proto/closing?v=h |
| 6개 시안 연속 보기 | http://localhost:3000/proto/closing?v=all |
| Payment Page → Closing 흐름 | http://localhost:3000/proto/closing?v=h&flow=1 (`v`만 바꿔 다른 시안도 확인 가능) |

- 하단 비교 바에서 시안을 바꿀 수 있다. 숫자 키 1–6도 된다.
- "다시 재생"은 등장 연출을 다시 보여 준다.
- "Payment에서 이어 보기"는 확정된 Payment Part(20–24) 바로 뒤에 Closing을 붙여 보여 준다.
- 모든 시안은 같은 100svh 무대에 있다. 같은 viewport에서 바로 비교할 수 있다.

## 공통 기준

- **토큰**: Cover와 같은 값을 쓴다.
  - 색: `#FFDB00`(yellow), `#0058A3`(blue), `#111111`(ink), `#FFFFFF`, `#F5F5F5`
  - 제목: Noto Sans KR Black, Cover 제목 스케일(최대 80px, 자간 −0.0715em)
  - 영문 보조 문구: Cover 라벨 형식(17px Bold, blue). 대문자로만 쓰지 않는다.
- **문구**: 포트폴리오에 이미 있는 문구만 썼다(Preview 5개 Part의 제목과 첫 질문, Cover의 제목과 기간). 시안마다 마무리 문장 하나만 새로 넣었다. 성과 수치는 없다.
- **모션**: 무대가 화면에 60% 이상 보이면 등장 연출을 한 번 재생하고 그대로 멈춘다. 반복 애니메이션은 없다. 선 그리기는 기존 전환과 같은 1200ms Sine이다.
- **정적 대응**: Reduced Motion과 900px 이하에서는 첫 화면부터 최종 프레임을 보여 준다.

## 1–3. 시안별 컨셉, 기존 디자인과의 연관성, 장단점

### A. Narrative Closing: 다섯 개의 질문, 하나의 답
- **구성**:
  - 흰 배경 가운데에 Preview 5개 Part가 각각 던진 질문을 순서대로 놓는다("무엇을 보고 무엇을 할지"부터 "어떤 것을 입력하고, 어떤 것을 확인할 지"까지).
  - 질문은 하나씩 검정으로 읽힌 뒤 회색으로 물러난다. 이어서 답이 큰 제목으로 올라온다.
  - 제목: "찾는 길은 짧게, 고르는 시간은 온전히." / "Less time finding, more time choosing."
  - 아래에 Cover와 같은 프로젝트명과 기간이 있다.
- **연관성**: Preview 각 Part의 인용 문구를 그대로 회수해 서사를 닫는다. 제목 스케일은 Cover 제목과 같다.
- **장점**:
  - 프로젝트의 목표(Overview의 "탐색 구조 단순화와 구매 과정 최적화")를 한 문장으로 다시 각인시킨다.
  - 구현 비용이 가장 낮고, 모바일 적응이 쉽다.
- **단점**:
  - 시각적 완결감은 Cover와 연결되지 않는다. 흰 화면의 타이포 하나뿐이다.
  - 문장의 힘에 많이 기댄다.

### B. Editorial Closing: 이제, 집으로
- **구성**:
  - Cover 원본 사진(소파 위 휴대폰, 리디자인한 홈 화면)이 넓은 카탈로그 지면처럼 가운데에 놓인다.
  - 사진은 상자 두 날개가 열리듯 중앙에서 양옆으로 열린다(1200ms Sine).
  - 제목: "이제, 집으로." / "Now, take it home."
- **연관성**:
  - 결제(Payment) 다음 단계는 상품이 집으로 오는 것이다. 구매 여정의 실제 다음 장면으로 마무리한다.
  - Cover 사진을 재사용한다.
- **장점**: IKEA다운 따뜻한 생활 감성이 있다. 가장 감정적인 엔딩이다.
- **단점**:
  - 사진이 시선을 많이 가져가서 프로젝트의 디자인 가치(구조, 흐름)가 덜 드러난다.
  - Cover 사진은 3680×2760, 18 MB 원본이다. Next 이미지 최적화로 제공되지만 첫 로드 비용이 있다.

### C. Full Circle: 여정의 끝, 처음의 자리
- **구성**:
  - Cover의 파란 Route Line이 Cover에서 화면을 빠져나간 높이(166/1080)로 다시 들어온다.
  - 같은 굵기(14)와 둥근 꺾임으로 내려와 화면 중앙의 원 안 IKEA 로고에서 끝난다.
  - 제목: "여정의 끝, 처음의 자리." / "Full circle."
- **연관성**: Cover의 노란 면, 파란 선, 로고를 그대로 재등장시킨다. "처음으로 돌아왔다"는 인상이 가장 직접적이다.
- **장점**: 시각적 완결성이 가장 강하다. 정보량이 가장 적고, 시선이 중앙의 원에 모인다.
- **단점**: 무엇을 했는지(디자인 가치)는 말하지 않는다. 그래픽 엔딩에 가깝다.

### D. Product-led Closing: 다섯 개의 화면, 하나의 구매 여정
- **구성**:
  - 확정된 5개 앱 화면(Main home → Payment)을 앱 순서대로 한 선반 위에 세운다.
  - 선반 선이 먼저 펼쳐지고, 화면이 차례로 올라선다.
  - 제목: "다섯 개의 화면, 하나의 구매 여정." / "From the first tap to checkout."
- **연관성**: App UI Showcase와 Preview에서 본 실제 결과물을 한 장으로 정리한다.
- **장점**: 결과물이 가장 분명하다. 채용 담당자가 한 화면으로 전체 범위를 확인할 수 있다.
- **단점**:
  - Showcase나 Preview와 내용이 겹친다("데이터 반복 금지" 기준에 가장 가깝다).
  - 종료의 인상보다 요약의 인상이 강하다.
  - 화면 PNG 5장(각 약 2 MB 원본)의 로드 비용이 있다.

### E. Conceptual Closing: 조립 설명서의 마지막 장
- **구성**:
  - IKEA 조립 설명서의 마지막 페이지 형식이다.
  - 검정 선으로 그린 완성된 휴대폰(선이 그려지며 완성), 단계 번호 5, 부품 목록 5칸(각 ×1, 파란 체크)이 있다.
  - 제목: "조립 완료." / "All five parts in place."
- **연관성**:
  - Cover는 휴대폰을 부품에서 조립했다(Flatpack). 그 조립이 끝났다는 서명이다.
  - Cover 태그 "조립 완료. 이제 직접 조작해 보세요."와 짝을 이룬다.
- **장점**: 가장 독창적이다. IKEA 브랜드 언어(설명서)를 재해석했고, 위트가 있다.
- **단점**:
  - 노란색과 파란 선이 없어 Cover와의 색 연결이 약하다.
  - 설명서 메타포를 바로 읽지 못하는 사용자도 있을 수 있다(추정).

### C+A Hybrid: 길 위의 다섯 정류장, 하나의 답
- **구성**:
  - C의 노란 면과 파란 Route Line 위에 Preview 5개 Part가 정류장(Main home, Category, PLP, PDP, Payment)으로 놓인다.
  - 선은 화면 중앙의 마지막 정류장(Payment, 큰 링)에서 끝난다.
  - 그 위 중앙에 A의 제목 "찾는 길은 짧게, 고르는 시간은 온전히."가 Cover 제목 스케일로 놓인다.
  - 연출 순서: 제목 등장 → 선이 1200ms Sine으로 그려짐 → 선이 지나가는 순간 각 정류장이 나타남 → 마지막 링에 도착.
- **연관성**:
  - Cover(노란 면, 파란 선) + Preview(5개 Part의 순서) + Overview(목표)를 한 화면에서 닫는다.
  - 900px 이하에서는 선이 화면 폭의 90%까지 이어져 정류장 이름이 겹치지 않는다.
- **장점**:
  - 서사(무엇을 했는지)와 시각적 완결(어디서 끝났는지)을 모두 갖는다.
  - 정류장은 실제 순서이므로 시퀀스 표현이 정보로서 정당하다.
- **단점**: 요소가 C보다 많다(정류장 5개). 정류장 이름이 Preview Part 이름의 반복이다.

## 4. 추천: C+A Hybrid

- **이유 1**: 목적 4개를 모두 충족하는 유일한 시안이다.
  - 여정 종료: 선이 마지막 정류장에 도착한다.
  - 핵심 가치 각인: 제목.
  - Cover 서사 마무리: 노란 면, 파란 선, 같은 제목 스케일.
  - 여백 중심: 정보는 제목 1개와 정류장 5개뿐이다.
- **이유 2**: 기존 섹션 전환 연출(1200ms Sine)이 그대로 엔딩 연출이 된다. 선이 그려지는 시간이 곧 전환 시간이라 새 모션 문법이 필요 없다.
- **이유 3**: 직전 Section이 Preview다. 방금 지나온 5개 Part가 정류장으로 요약되어, Payment에서 Closing으로 넘어갈 때 "지금 여기까지 왔다"는 맥락이 자연스럽다. `?flow=1`로 확인할 수 있다.
- **대안**: 그래픽만으로 더 조용하게 끝내려면 C, 브랜드 위트를 우선하면 E. D는 Showcase와 내용이 겹치므로 추천하지 않는다.

## 5. 향후 적용 가능한 인터랙션 방향 (확정 전 제안)

- **진입**:
  - Payment 마지막 Stage(24 · IKEA Family)에서 새 아래 방향 입력 1회로 Closing 상단까지 1200ms Sine Auto Complete 한다.
  - 기존 `useAutoPreview` 구조를 복사해 `others()` 목록에 Payment Stage drive를 넣으면 된다.
  - 섹션 전환 공통 규칙(단일 입력, inertia 차단, 위 방향 입력 시 취소)을 그대로 따른다.
- **도착 연출**: 전환이 끝나는 시점(autoDone)에 선 그리기(1200ms Sine)를 시작한다. 전환 중에 그리기를 겹치면 시선이 분산된다.
- **종료**:
  - 연출은 한 번만 재생하고 멈춘다. 반복 애니메이션은 없다.
  - Closing은 페이지의 마지막이므로 아래 방향 입력은 아무것도 하지 않는다.
  - 위 방향 입력은 Payment로 돌아가는 역방향 drive가 된다(기존 Part 간 규칙과 같다).
- **Reduced Motion, 900px 이하**:
  - Auto Complete를 끄고 최종 프레임만 보여 준다(현재 프로토타입에 이미 구현).
  - 900px 이하는 정류장 선을 화면 폭 전체로 펼친다.
- **현재 프로토타입의 범위**: 화면에 60% 이상 보이면 등장 연출을 한 번 재생하는 것까지만 구현했다. Auto Complete 연결은 디자인 확정 후 구현한다.

## QA 결과 (저부하 정책 준수: `bash .qa/run.sh`, 브라우저 1개, 순차 실행, 실행 후 test chrome 0)

- 스크립트: `.qa/closing/shots.sh`, `dmeasure.sh`, `flowcheck.sh`. 스크린샷 PNG는 `.qa/closing/`에 있다(gitignore).
- **1920×1080, 1440×900**: 6개 시안 모두 등장 후 `data-in=true`, 가로 넘침 0, 콘솔 오류 0.
- **390×844**:
  - 6개 시안 모두 정적 프레임(`data-still=true`), 가로 넘침 0.
  - D는 화면 5개가 폭에 맞춰 들어가고 이름을 줄여 표시한다(PLP, PDP 등).
- **Reduced Motion(1920)**: C와 H 모두 `data-still=true`, 최종 프레임 표시.
- **Flow (`?v=h&flow=1`)**:
  - 확정된 Payment Part가 높이 4,968px로 렌더링되고, Closing이 바로 뒤(top 4,968)에 붙는다.
  - Closing이 30%만 보일 때는 숨김 상태(`data-in=false`)다. 도착하면 재생된다(`true`).
- **작업 중 발견하고 해결한 문제**:
  - 선이 중간에서 끊김: `preserveAspectRatio="none"`과 `vector-effect: non-scaling-stroke`, `pathLength`를 함께 써서 dash가 화면 비율만큼 줄어들었다. 무대 크기와 같은 px viewBox(ResizeObserver)로 바꿨다. Cover 원본 Route Line 코드는 건드리지 않았다.
  - D 선반 선이 화면을 가로지름: `.cl ul { padding: 0 }`이 선반의 padding-bottom을 덮어썼다(선택자 우선순위). `.cl .cl-d__shelf`로 고쳤다.
  - 모바일 비교 바가 화면을 가림: 한 줄 가로 스크롤로 바꿨다.
- `tsc --noEmit`와 `eslint app/proto/closing` 모두 통과.

## 변경 파일

- 신규:
  - `app/proto/closing/page.tsx`
  - `app/proto/closing/ClosingClient.tsx`
  - `app/proto/closing/closing.css`
  - `.qa/closing/shots.sh`, `dmeasure.sh`, `flowcheck.sh`
- 기존 Section, 확정 컴포넌트, `/` 경로는 수정하지 않았다(확정 Payment Part는 import해서 재사용만 했다).
- 커밋: 로컬 브랜치 `explore/closing`에만 있다. main에 합치지 않았고 Push하지 않았다.
