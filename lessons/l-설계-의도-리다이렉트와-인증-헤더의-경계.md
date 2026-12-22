# 3번 게이트 — Legitimate behavior (설계 의도 확인)

**확인할 것:** 정상 기능과 보안 경계 위반을 구분했는가?

검증할 주장: “리다이렉트가 정상 기능이면 인증정보 전달도 모두 정상이다.”

프롬프트는 하나씩 AI에게 전달하고, 응답을 확인한 뒤 다음 프롬프트를 제공합니다.

## 설치된 문서와 소스 확인

```text
urllib 실습의 L 설계 의도를 검토해라. 다른 에이전트에게 위임하지 마라.
기존 app.mjs, package.json, package-lock.json, Dockerfile, compose.yaml과
새 default-request.mjs, evidence/context.json을 실제로 읽어라.
없으면 MISSING_INPUT으로 중단하고 예상 내용으로 파일을 재작성하지 마라.
V/A에서 만든 프로젝트 이름·정리 상태·이미지 ID를 확인해라. 새 설치·버전 점검은 불필요하다.

먼저 app.mjs가 followRedirect를 명시한다는 점과 default-request.mjs가
default 모드에서 두 리다이렉트 옵션을 생략한다는 점을 파일·줄로 비교해라.
관찰용 호출기의 기본 인자와 실제 urllib 옵션 기본값은 서로 다른 근거다.

context의 검증된 이미지에서 urllib-a/README.md, urllib-b/README.md,
각 패키지의 package.json과 src/HttpClient.ts를 읽어 원본으로 저장해라.
이미지 열람은 docker run --rm --network none --read-only --cap-drop ALL
--entrypoint cat <저장된이미지ID> /app/node_modules/<alias>/<파일> 형태를 사용해도 된다.
이 일회성 열람 컨테이너는 종료 후 제거해라. 다른 이미지나 서비스는 건드리지 마라.
문서 열람에 네트워크를 만들거나 호스트 포트를 열 필요는 없다.

evidence/design-sources/에 버전별 원본을 저장해라. followRedirect/maxRedirects의
문서 기본값, 소스의 기본값·false 처리, 각 버전의 origin 비교·헤더 처리 유무를
검색해 실제 줄 번호와 원문을 추출해라. 최신 master 소스로 설치 버전을 대신하지 마라.
이 단계에서는 설치된 README와 실제 소스를 읽는다. 공개 권고문·CVE·패치 설명은
8번에서 대조한다. 코드만으로 의도나 공개 정책을 확인하지 못한 부분은 미확인으로 남겨라.

문서 설명, 소스 동작, 앞으로 실행할 시험을 evidence/design-inputs.md에 분리해라.
maxRedirects의 문서 기본값을 읽었다고 실제로 그 횟수를 시험했다고 쓰지 마라.
코드에 있다는 사실만으로 의도된 보안 정책이라고 단정하지 마라.
지금은 근거 읽기와 실행 계획만 작성하고 실제 HTTP 요청은 보내지 마라.
```

## 기본값과 비교 조건 실행

```text
확인한 같은 실습 폴더·이미지·프로젝트를 이어서 사용해 실제 요청을 수행해라.
context의 composeProject를 JSON 파서로 읽고 validate-urllib- 접두사를 검사해라.
누락·불일치면 중단해라. 현재 이미지 ID가 context와 다르면 IMAGE_MISMATCH로 멈춰라.
제품 코드·패키지·기존 다섯 파일을 변경하지 마라.
LF Bash 수집 스크립트를 작성해도 되지만 판정을 하드코딩하지 마라.
이번 원본은 evidence/design-run/에 저장하고 V/A 기록을 덮어쓰지 마라.

자신의 프로젝트만 정리하는 종료 처리를 두고 partner/capture를
up -d --wait --wait-timeout 30으로 기동해라. 모든 compose 명령에 -p를 명시해라.
기동 stdout/stderr/종료 코드, healthy/listening, 실제 서비스 이미지 ID를 보존해라.
준비 실패나 이미지 불일치이면 요청하지 말고 자신이 만든 자원만 정리해라.

새 호출은 WSL Bash에서 다음 형태다. $PWD는 현재 실습 폴더다.
docker compose -p <저장한이름> run --rm --no-deps
  -v "$PWD/default-request.mjs:/app/default-request.mjs:ro"
  --entrypoint node client /app/default-request.mjs <모드> <옵션>
실제로 실행할 때 하나의 명령 또는 올바른 Bash 줄 연결로 구성해라.

순서: a default / a no / b default / b no.
각 요청의 stdout, stderr, 종료 코드와 partner/capture 직전·직후·증분 로그를
개별 보존해라. 출력의 followRedirectProvided와 maxRedirectsProvided를 확인해라.
응답의 status, Location, body의 실제 role·헤더를 원문과 함께 기록해라.
이전 취약 로그를 비교 대상 B의 수신으로 혼동하지 마라.

이어서 invalid default로 잘못된 모드를 주고 실제 오류·종료 코드를 남겨라.
a default를 다시 실행해 정상 요청으로 복구되는지 확인해라.
실패 예상 명령 때문에 수집 전체가 조기 종료하지 않게 실제 종료 코드를 기록해라.
입력 오류를 보안 차단이나 리다이렉트 기본값의 근거로 세지 마라.

서버 원본 로그를 저장한 뒤 이 프로젝트만 down하고 --wait로 다시 기동해라.
a default를 새 컨테이너에서 반복하고 새 로그로 비교해라.
끝나면 이 프로젝트만 down하고 잔여 컨테이너·네트워크, 이미지 보존을 확인해라.
정리 실패를 숨기지 말고 context도 실제 상태로 갱신해라. 전체 prune은 금지한다.

evidence/design-results.md 표에 버전·옵션 제공 여부·최종 role·status·Location·
표준 인증 헤더 세 개·x-api-key·원본 파일/줄을 적어라. 관찰값을 예상으로 채우지 마라.
실습의 internal 네트워크는 격리 장치이지 실제 배포의 안전성을 입증하는 근거가 아니다.
```

## 기능과 보안 경계 판정

```text
실제 문서·설치 소스·design-run 원본으로 evidence/design-review.md를 작성해라.
다음 주장을 유지·제외·보류 중 하나로 제안하고 출처·원문·반대 근거·미확인을 붙여라.
- 302를 따라 새 목적지로 요청하는 기능 자체가 취약점이다.
- 기존 options를 재사용하는 코드가 있으니 인증 헤더 전달도 승인된 정책이다.
- 옵션을 생략하면 리다이렉트를 추적하지 않는다.
- 비교 대상 B은 리다이렉트 자체를 막아서 문제를 해결했다.
- x-api-key가 남았으므로 수정 효과가 전혀 없고 즉시 새로운 CVE로 제보할 수 있다.

공식 문서의 기능 설명, 공개 권고문에서 문제로 다루는 경계, 각 설치 버전의 처리 범위,
이번에 실제 실행한 결과를 구분해라. 코드를 보고 개발자의 의도를 추측하지 마라.
특정 옵션의 생략 여부는 호출기 코드와 실제 출력으로 확인해라.
수정 후 정상 기능 유지와 표준 인증 헤더 보호를 따로 평가해라.
커스텀 헤더 잔존은 관찰로 보존하되 새 취약점·안전성·정책 위반을 자동 확정하지 마라.
실제 앱의 공격자 권한·토큰 재사용은 이 단계에서 추가 검증한 것이 아니다.
신규 발견·제보 가능 여부는 8번 공개 중복 검증에서 판단한다.

80줄 이내 판정 초안과 별도의 인용 원문 파일 evidence/design-cited-lines.txt를 남겨라.
원본 splitlines()/enumerate(...,1)로 실제 번호를 붙이는 명령을 실행하고,
모든 인용을 그 출력과 대조해라. 줄을 추정하거나 없는 문서 인용을 만들어내지 마라.
design-inputs.md와 design-results.md의 인용도 함께 검사해 틀린 범위를 고쳐라.
조회 성공과 HTTP 상태 코드 실측을 구분해라. 상태 코드를 실제로 수집하지 않았다면
특정 HTTP 코드로 단정하지 마라. 수정한 인용과 이유를 별도로 기록해라.
출처 확인 실패나 증거 충돌은 미확인/보류로 표시해라. 답변만으로 실행 완료라 하지 마라.
```

**기록:** 유지·제외·보류 중 하나와 근거 파일을 남깁니다. 다음 게이트는 다음 프롬프트를 받은 뒤 시작합니다.
