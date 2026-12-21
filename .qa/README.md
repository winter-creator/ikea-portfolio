# .qa — 프로젝트 QA 실행 지침 (저부하 정책, 2026-12-19)

모든 브라우저 QA는 `.qa/run.sh`로만 실행한다. 정책 원문은 프로젝트 루트 `CLAUDE.md`의 「QA 실행 정책」.

| 파일 | 역할 |
|---|---|
| `run.sh <script> [args]` | 실행 진입점. 락(동시 1회), 브라우저 1개(namespace `ikea-portfolio`, session `ikea-qa`), 타임아웃, 종료·오류·중단 시 브라우저 종료(trap), 시작 전 잔여 정리 |
| `lib/bin/agent-browser` | run.sh 안에서만 쓰이는 shim. 스크립트가 지정한 `--session`을 무시하고 모든 호출을 같은 브라우저로 보냄. 호출마다 `QA_CMD_TIMEOUT`(기본 90 s) |
| `cleanup.sh` | 중단(Esc) 후 잔여 정리: 프로젝트 namespace 세션 종료, 데몬이 사라진 테스트 Chrome 고아 프로세스 종료, 쓰지 않는 임시 프로필 삭제. 사용자 Chrome은 건드리지 않음 |
| `status.sh` | 테스트 Chrome 인스턴스/하위 프로세스 수, 락, CPU·RAM 확인(읽기 전용) |
| `preview/pdp/suite.sh` | PDP QA를 해상도·시안별로 순차 실행 |

## 사용
```
bash .qa/status.sh                                   # 시작 전 확인
bash .qa/run.sh .qa/preview/pdp/suite.sh flow        # 일부만
QA_TIMEOUT=1800 bash .qa/run.sh .qa/preview/pdp/suite.sh   # 전체(기본 1200 s)
bash .qa/cleanup.sh                                  # 중단 후
```

## 규칙
- 테스트 브라우저 인스턴스 동시 최대 1개, Worker 1개. 스크립트 안팎에서 `&`, `wait`로 병렬 실행하지 않는다.
- 해상도·시안은 같은 브라우저에서 `set viewport` + `open`으로 순차 전환한다.
- 새 스크립트도 `agent-browser`를 그냥 호출하면 된다(run.sh가 세션·타임아웃을 강제). `close`는 run.sh가 한다.
- 이전 스크립트(다른 섹션 폴더)는 수정하지 않아도 run.sh로 실행하면 같은 규칙이 적용된다. 단 스크립트 내부에 `&` 병렬이 있으면 순차로 고친 뒤 실행한다.
- Playwright를 도입하는 경우: `workers: 1`, `fullyParallel: false`, 테스트별 `timeout`, `globalTeardown`에서 브라우저 종료.
- Chrome 1 인스턴스 = 하위 프로세스 약 13개(약 0.7 GB). 「Chrome 프로세스 10개 이상」은 인스턴스 1개일 수 있으니 `status.sh`의 instances 값으로 판단한다.
