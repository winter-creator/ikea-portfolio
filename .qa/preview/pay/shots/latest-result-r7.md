# Latest result — Pretendard 복원 시도 및 사용자 Figma 수정 대기 (2026-12-21)

- 이전 보고(Figma 동기화 잔여 문제 보정)는 `.qa/preview/pay/shots/latest-result-r6.md`에 보관했다.
- **상태: 차단됨.** Figma MCP 실행 환경에서 Pretendard를 쓸 수 없다. 그래서 Figma 레이어는 하나도 바꾸지 않았다.
- 대체 폰트는 적용하지 않았다.

## 1. 사용자 의사결정 반영

| 결정 (2026-12-21) | 반영 위치 |
|---|---|
| Category → PLP 전환: 현재 수정 방식 승인 (슬라이드 320 / 펼침 340 / 누름 지연 60ms) | SPEC.md P15 "APPROVED" |
| Reduced Motion: 주석 잉크 opacity fade 360ms 유지 | SPEC.md Reduced Motion 항목 |
| Preview Head: 웹 우측 정렬 유지 (Figma 왼쪽 정렬은 정렬 기준 아님) | SPEC.md Part Head 항목 |
| Pretendard: 사용자 PC에 설치되어 있음 | 2절 |
| Figma 상세 디자인: 사용자가 추가 수정 예정 | 웹 수정, 재동기화, 배포를 보류한다 |

웹 코드와 디자인은 이번 작업에서 바꾸지 않았다. 바뀐 것은 SPEC.md 기록뿐이다.

## 2. Figma 실행 환경의 Pretendard 접근 여부

**직접 확인한 사실** (파일 `1cyTMbTVQECCp5zbINgGSu`, 새 MCP 세션)
- `listAvailableFontsAsync`는 8,927개 스타일, 1,938개 family를 반환한다. Pretendard는 0개다.
  - 같은 목록에 있는 한글 폰트: Noto Sans KR, NanumGothic 등.
- `loadFontAsync({family:"Pretendard"})`는 Regular, SemiBold, Bold 모두 실패한다. 오류는 `The font family "Pretendard" does not exist.`이다.

**원인 (추정, 근거 있음)**
- Figma MCP(`use_figma`)는 사용자 PC의 Figma 앱이 아니라 Figma 서버 쪽 실행 환경에서 돈다.
- 이 환경은 Figma가 호스팅하는 폰트(Google Fonts 등)와 팀 공유 폰트만 본다. 사용자 PC에 설치된 로컬 폰트는 보이지 않는다.
- 그래서 PC에 Pretendard가 설치되어 있어도 MCP에서는 쓸 수 없다.

**해결 방법**

| 방법 | 내용 | 비고 |
|---|---|---|
| A. 로컬 플러그인 (권장) | 사용자의 Figma 데스크톱 앱에서 같은 복원 스크립트를 개발용 플러그인으로 실행한다. 데스크톱 앱은 PC에 설치된 폰트를 쓸 수 있다 | 외부 설치가 필요 없다. 프로젝트 안의 파일 2개만 쓴다 |
| B. 팀 공유 폰트 | Figma 조직에 Pretendard를 공유 폰트로 올린다. 그러면 MCP에서도 보이고, 내가 직접 적용할 수 있다 | Organization 또는 Enterprise 요금제가 필요하다(추정) |

**방법 A 사용 순서**
1. Figma **데스크톱 앱**에서 이 파일을 연다. 브라우저에서는 로컬 폰트가 보이지 않을 수 있다.
2. 메뉴에서 Plugins → Development → **Import plugin from manifest…**를 선택한다.
3. 다음 파일을 고른다: `C:\Users\PC\OneDrive\바탕 화면\IKEA portfolio\.qa\figma-sync\pretendard-plugin\manifest.json`
4. Plugins → Development → IKEA Portfolio — Live Device Pretendard restore → **1. Dry run**을 실행한다.
   - 결과 창에서 `lack`이 `[]`인지 확인한다.
   - `matched`가 기기별 텍스트 수와 같은지 확인한다(3절).
5. 같은 메뉴에서 **2. Apply**를 실행한다.
   - 실행 전에 "Before Live Device Pretendard restore" 버전이 자동 저장된다.
   - Pretendard 스타일이 하나라도 없으면 아무것도 바꾸지 않고 멈춘다.
6. 결과 창 내용을 보내 주면 MCP로 검증한다. 검증 항목은 폰트 family, 스타일, 레이어 수, 사용자 수정 보존이다.

## 3. Live Device별 Dry Run 결과 (MCP, 읽기 전용, 변경 0)

**적용 범위**
- Live Device 10개 프레임 안의 TEXT 노드만 대상이다.
- 포트폴리오 Title, Sub Title, Body, 주석은 대상이 아니다.

**매칭 방식**
- 기본: 웹 캡처의 같은 기기에서 (텍스트 앞 18자, 크기)가 같은 run을 찾는다.
- 보조 1: 다른 기기에서 같은 run을 찾는다.
- 보조 2: Main home 캐러셀처럼 축소된 카드는 비율을 계산해 찾는다.
- 크기가 섞인 노드는 범위별로 나눠 매칭한다.
- 같은 텍스트·크기 후보가 여럿이면, 노드의 현재 행간·자간·정렬에 가장 가까운 것을 고른다.

| 기기 | 노드 | 텍스트 | 매칭 | Weight 변경 (현재 → 복원) | 미매칭 |
|---|---|---|---|---|---|
| Main home | `102:130` | 83 | 82 (축소 카드 15 포함) | Bold → SemiBold 33, 나머지 유지 | 1 (`102:289`, 레이어 텍스트 손상) |
| Category 09 | `102:615` | 55 | 55 | Bold → SemiBold 9 | 0 |
| Category 10 | `102:1019` | 43 | 43 | Bold → SemiBold 9 | 0 |
| Category 11 | `102:1361` | 43 | 43 | Bold → SemiBold 9 | 0 |
| PLP | `102:1703` | 89 | 89 | Bold → SemiBold 13 | 0 |
| PDP 칩 1 | `102:2344` | 73 | 73 | Bold → SemiBold 11 | 0 |
| PDP 칩 3 | `102:2867` | 75 | 75 | Bold → SemiBold 11 | 0 |
| PDP 칩 4 | `102:3397` | 76 | 76 | Bold → SemiBold 11 | 0 |
| Payment 20 | `102:3930` | 74 | 74 | Bold → SemiBold 8 | 0 |
| Payment 22 | `102:4394` | 74 | 74 | Bold → SemiBold 8 | 0 |
| **합계** | | **685** | **684** | **SemiBold 122 run** | **1** |

- 크기, 행간, 자간, 정렬의 차이는 모든 매칭 노드에서 0이다. 이 값들은 이미 웹과 같다. 복원할 것은 family(Noto Sans KR → Pretendard)와 SemiBold(600) 122개 run뿐이다.
- `102:289`(Main home 캐러셀 "놀이텐트")는 Figma 레이어 텍스트가 `놀이���트`로 깨져 있다. 로컬 플러그인은 손상 문자를 고려해 이 노드도 매칭한다(오프라인 시뮬레이션으로 확인). 텍스트 내용 자체는 바꾸지 않는다. 수정할지는 사용자가 정한다.
- 첫 dry run에서 발견한 문제 2건은 dry run에서 고쳤다. 적용 전이라 영향은 없었다.
  - `fontSize`가 섞인 가격 노드 3개에서 스크립트 오류가 났다. 범위별 처리로 고쳤다.
  - Payment의 `IDANÄS` 노드 2개가 서로 바뀌어 매칭됐다. 가까운 후보를 고르는 방식으로 고쳤다.

## 4. 전체 폰트 및 Weight 복원 결과

- **미완료(차단됨).** 적용 0건이다.
- 준비된 것:
  - MCP용 스크립트: `.qa/figma-sync/gen-font-all.js mcp [apply]`
  - 로컬 플러그인: `.qa/figma-sync/pretendard-plugin/`
- 오프라인 시뮬레이션(stub)으로 확인한 것:
  - Pretendard가 없으면 Apply는 변경과 버전 저장 없이 멈춘다.
  - Pretendard가 있으면 버전을 저장한 뒤 범위별로 폰트·행간·자간을 적용한다.

## 5. 수정된 Figma Node ID

없음. 이번 작업의 Figma 호출은 모두 읽기 전용이었다(폰트 목록, 폰트 로드 시도, dry run 3회).

## 6. 사용자 수정사항 보존

- Figma에 쓰기 호출이 없었으므로 기존 7개 페이지와 Preview 페이지의 사용자 수정(Part Head Body 등)은 그대로다.
- 복원을 적용할 때도 다음은 바뀌지 않는다:
  - Live Device 밖의 텍스트.
  - 텍스트 내용, 레이어 구조, 컴포넌트, 오버라이드 구조.
- 적용 시 바뀌는 것은 매칭된 TEXT 노드의 폰트 family·스타일·행간·자간·정렬 속성뿐이다. 현재 값과 차이가 0이므로 실제로 달라지는 것은 family와 weight뿐이다.

## 7. 미해결 사항

1. Pretendard 적용: 방법 A(로컬 플러그인)를 사용자가 실행하거나, 방법 B(공유 폰트)가 필요하다.
2. `102:289` 레이어 텍스트 손상(`놀이���트`): 이전 동기화 때 생긴 것으로 추정한다. 텍스트 수정은 사용자 승인 사항이다.
3. 로컬 플러그인은 Pretendard 스타일 이름이 `Regular / Medium / SemiBold / Bold`라고 가정한다. 설치본의 스타일 이름이 다르면(예: `Semi Bold`) Apply가 변경 없이 멈추고 `lack`에 표시한다. 그때 이름 매핑을 고친다.
4. 사용자 Figma 상세 수정이 끝날 때까지 웹 디자인 수정, 전체 재동기화, 배포를 보류한다.
