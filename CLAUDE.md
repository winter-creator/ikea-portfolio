# IKEA portfolio — 프로젝트 지침

## QA 실행 정책 (저부하, 사용자 결정 2026-12-19 · 모든 세션에 적용)

과부하 사례: QA 스크립트마다 다른 `agent-browser --session` 이름을 쓰고 `close`를 하지 않아, 브라우저 15개(Chrome 하위 프로세스 173개, 약 14 GB)가 쌓였다. 병렬 실행(`&`)과 Esc 중단이 겹치면서 늘어났다.

1. 브라우저 QA는 반드시 `bash .qa/run.sh <script>`로 실행한다. agent-browser를 직접 실행하거나 run.sh 없이 QA 스크립트를 돌리지 않는다.
2. 테스트 브라우저 인스턴스는 동시에 최대 1개, Worker는 1개다. 해상도별·시안별 테스트는 같은 브라우저에서 순차 실행한다. 병렬(`&`, `wait`, 여러 Bash 호출 동시 실행)은 금지한다.
3. run.sh가 보장하는 것: 락(QA 중복 실행 거부, 끝난 실행의 락 자동 해제), 같은 브라우저 재사용, 호출 타임아웃(`QA_CMD_TIMEOUT`, 기본 90 s), 전체 타임아웃(`QA_TIMEOUT`, 기본 1200 s), 종료·오류·중단 시 브라우저 종료(trap), 시작 전 잔여 정리.
4. QA 전후로 `bash .qa/status.sh`를 실행해 테스트 인스턴스가 0 또는 1인지 확인한다. QA가 Esc나 오류로 중단되면 다음 작업 전에 `bash .qa/cleanup.sh`를 실행한다.
5. 정리 대상은 프로젝트 QA가 만든 프로세스뿐이다(namespace `ikea-portfolio`, `agent-browser-chrome-*` 임시 프로필). 사용자의 Chrome과 다른 프로그램은 종료하지 않는다.
6. 검증 범위와 품질은 줄이지 않는다. 순차 실행으로 시간이 늘어나는 것은 허용한다.
7. 세부 사용법은 `.qa/README.md`에 있다.
