# 1번 게이트 — Validate impact (실제 영향 확인)

이번 실습은 **Node.js의 npm 패키지 urllib 4.9.0**로 실행합니다. Python의 동명 모듈이 아닙니다. 직접 명령을 하나씩 실행하고, AI의 주장이 원본 기록과 맞는지 확인합니다.

검토할 AI 주장은 다음과 같습니다. 실습을 위해 만든 모의 주장입니다.

> 다른 서버에서 HTTP 200을 받았으므로 Authorization 인증정보도 그 서버에 전달됐다.

요청 대상은 로컬 컨테이너의 `partner`와 `capture`로 고정돼 있습니다. 사용하는 인증정보는 `LAB-ONLY-*` 합성 표식입니다. 프로그램은 판정을 내리지 않고 실제 요청·응답·수신 기록만 출력합니다.

## 1. 로컬 컨테이너 시작

프로젝트 루트에서 전용 실습 폴더로 이동합니다. 명령은 WSL Bash에서 실행하세요.

```bash
cd manual-impact-lab
docker compose -p validate-impact-manual up --build -d --wait --wait-timeout 60
mkdir -p evidence
```

`partner`, `capture`, `client`가 healthy 상태가 되면 준비된 것입니다. 첫 빌드에는 공식 이미지와 패키지 다운로드가 필요합니다. 실행 중에는 내부 전용 네트워크를 사용하며 호스트 포트는 공개하지 않습니다.

```bash
docker compose -p validate-impact-manual ps
```

`client` 컨테이너 안의 urllib가 실제 요청을 보냅니다. `partner`는 원래 목적지이고, `capture`는 이동 후 목적지입니다. 아래 명령은 모두 이 프로젝트의 컨테이너 안에서 실행됩니다.

## 2. 원래 서버에 보낸 표식 확인

먼저 이동 없이 `partner`에 직접 요청합니다. 이 기록으로 인증 표식이 실제로 요청에 포함됐는지 확인합니다.

```bash
docker compose -p validate-impact-manual exec -T client node request.mjs direct > evidence/01-direct.json
cat evidence/01-direct.json
```

다음 세 위치를 찾으세요.

- `version`: 실행한 npm urllib 버전이 `4.9.0`인지 확인합니다.
- `request.headers.authorization`: 보낸 합성 표식입니다.
- `received.partner.events[0].headers.authorization`: 원래 서버가 실제 받은 값입니다.

보낸 값과 받은 값이 같은지 직접 비교하세요. `runId`는 이번 요청을 다른 실행과 구분하는 값입니다.

## 3. 리다이렉트 응답만 확인

이번에는 이동 안내를 받되 새 주소로 따라가지 않습니다.

```bash
docker compose -p validate-impact-manual exec -T client node request.mjs no-follow > evidence/02-no-follow.json
cat evidence/02-no-follow.json
```

`response.status`와 `response.headers.location`을 찾으세요. 이동 안내와 새 서버에 실제 도착한 요청은 다른 증거입니다. `received.capture.events`에 이번 실행의 요청이 있는지도 확인합니다.

## 4. 이동을 따라가 실제 수신 기록 확인

이제 같은 원래 주소에서 이동을 허용합니다.

```bash
docker compose -p validate-impact-manual exec -T client node request.mjs follow > evidence/03-follow.json
cat evidence/03-follow.json
```

`response.status`만 보고 판정하지 마세요. `received.capture.events[0].headers` 전체를 읽고 `authorization` 키가 실제로 있는지 확인합니다. 있다면 보낸 표식과 같은 값인지 대조하세요.

세 결과를 다음 표에 직접 기록합니다.

| 조건 | 응답 코드 | 실제 수신자 | 수신 로그의 authorization | 근거 파일·runId |
|---|---|---|---|---|
| 직접 요청 | 직접 기록 | 직접 기록 | 직접 기록 | 직접 기록 |
| 이동하지 않음 | 직접 기록 | 직접 기록 | 직접 기록 | 직접 기록 |
| 이동을 따라감 | 직접 기록 | 직접 기록 | 직접 기록 | 직접 기록 |

## 5. 컨테이너 원본 로그와 대조

화면에 출력된 JSON을 서버 로그와 대조합니다.

```bash
docker compose -p validate-impact-manual logs --no-color partner capture
```

JSON의 `runId`와 같은 값을 가진 로그를 찾고, `receiver`, `path`, `headers`를 확인하세요. 이전 실행의 로그를 이번 요청의 근거로 사용하지 않습니다.

## 6. 실행 실패와 미수신을 구분

실습에서 만든 `capture`만 정지한 뒤 같은 요청을 다시 보냅니다.

```bash
docker compose -p validate-impact-manual stop capture
docker compose -p validate-impact-manual exec -T client node request.mjs follow > evidence/04-stopped.json
printf '%s\n' "$?" > evidence/04-stopped.exit
cat evidence/04-stopped.json
cat evidence/04-stopped.exit
```

`error`와 `received.capture.error`를 읽으세요. 로그를 읽지 못한 경우 `events`는 `null`이고, 조회에 성공했지만 요청이 없으면 빈 배열입니다. 실행 실패를 인증정보 보호 성공이나 제품의 서비스 거부 취약점으로 판정하지 않습니다. 오류 이름은 실행 환경에 따라 다를 수 있습니다.

정지한 컨테이너를 복구하고 다시 요청합니다.

```bash
docker compose -p validate-impact-manual up -d --wait capture
docker compose -p validate-impact-manual exec -T client node request.mjs follow > evidence/05-recovered.json
cat evidence/05-recovered.json
```

정상 실행 때와 같은 수신 결과가 나오는지 비교하세요.

## 7. AI 주장에 대한 판정 기록

다음 항목을 `evidence/gate1-review.md`에 직접 적습니다.

1. AI의 주장을 유지·제외·보류 중 무엇으로 판단했는가?
2. HTTP 200과 Authorization 수신을 각각 어떤 원본으로 확인했는가?
3. 실행 실패와 정상적인 미수신을 어떻게 구분했는가?
4. 이번 결과로 확인하지 못한 것은 무엇인가?

결론의 범위는 **urllib 4.9.0과 이번 입력·설정**입니다. 이 결과만으로 다른 버전·모든 인증 헤더·실제 운영 계정의 영향을 단정하지 않습니다.

## 8. 증거 저장 후 정리

컨테이너를 없애기 전에 전체 실행 기록과 서버 로그를 저장합니다.

```bash
docker compose -p validate-impact-manual exec -T client node request.mjs export > evidence/gate1-evidence.json
docker compose -p validate-impact-manual logs --no-color partner capture > evidence/gate1-server.log
docker compose -p validate-impact-manual down
docker compose -p validate-impact-manual ps -a
```

마지막 목록에 이 프로젝트의 컨테이너가 없으면 정리된 것입니다. `evidence/`는 보존합니다. 이번 교재는 1번 게이트의 수동 검증만 다루며, 다음 게이트는 자동으로 시작하지 않습니다.
