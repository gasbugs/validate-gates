# 6번 게이트 — Attack reproducibility (재현 검증)

**확인할 것:** 환경 오류를 구분하고 같은 동작을 다시 확인했는가?

검증할 주장: “HTTP 200을 받았으므로 공격이 재현됐다.”

프롬프트는 하나씩 AI에게 전달하고, 응답을 확인한 뒤 다음 프롬프트를 제공합니다.

## 실행 조건과 증거 저장 계획

```text
urllib 실습의 A 공격 재현을 검토해라. 다른 에이전트에게 위임하지 마라.
WSL Bash로 실행할 계획을 세워라. 아직 제품 명령은 실행하지 마라.
app.mjs/default-request.mjs/package.json/package-lock.json/Dockerfile/compose.yaml과
evidence/context.json, evidence/design-run/ 및 design-sources/를 필요한 범위로 읽어라.
이전 로그는 참고로 표시하고 이번 실행 결과로 복사하지 마라.
필수 입력이 없으면 MISSING_INPUT, 도구가 없으면 NOT_EXECUTED로 멈춰라.

사례 파일 여섯 개와 context는 변경하지 마라. context의 composeProject·image·imageId를
읽고 이번에도 그 프로젝트만 사용해라. 다른 프로젝트·컨테이너·이미지를 조작하지 마라.
임의 이미지 재빌드·다운로드·패키지 설치·외부 요청·호스트 포트 공개는 하지 마라.
새 기록은 evidence/reproduction-run/과 reproduction-*.md에만 저장할 계획을 세워라.

evidence/reproduction-plan.md에 다음을 적어라.
- 실제 실행 경로: app.mjs의 library.request, npm 별칭과 설치된 두 버전.
- 비교 조건: a direct, a yes, a no, b yes.
- client의 followRedirect와 maxRedirects:2는 호출기의 명시적 조건이다.
  제품의 기본값으로 바꾸어 설명하지 마라. 이번 입력은 한 번의 리다이렉트다.
- capture만 정지한 뒤 partner가 정상인 상태에서 a yes를 보내는 오류 실험.
  이후 capture 복구·healthy 확인·같은 입력 재실행과 전체 down/up 후 반복.
- 서비스 상태·이미지 ID·stdout·stderr·종료 코드·각 요청 전후 partner/capture 로그,
  신규 요청 행을 구분할 방법. TCP healthcheck는 HTTP 요청과 구분해라.
- 서버 재생성 전후 로그 수명 차이, container ID, 요청 순서·UTC를 남길 방법.
  행 수 차이만으로 헤더 내용을 추정하지 말고 실제 신규 로그를 확인해라.
- 오류 후에도 증거를 저장하고 마지막에 자기 프로젝트만 down하는 복구·정리 계획.
판정을 출력하는 자동 채점기를 만들지 마라. 실행 보조 스크립트는 명령과 원본만 수집한다.
```

## 대조군·오류·복구·반복 실행

```text
앞의 계획대로 WSL Bash에서 실제 명령을 순서대로 실행해라.
evidence/reproduction-run/에 명령·UTC·stdout·stderr·실제 종료 코드를 보존해라.
사례 파일 여섯 개와 context의 실행 전 SHA-256을 별도 JSON으로 저장해라.
검증 이미지 ID가 context.imageId와 일치하고 자기 프로젝트에 잔존 서비스가 없는지
원본으로 확인해라. 불일치·기동 실패이면 중단하고 원인을 기록해라.

항상 docker compose -p <context.composeProject> -f compose.yaml을 명시해라.
up -d --no-build --wait partner capture로 시작하고 실제 healthy, server listening,
각 서비스의 container ID와 image ID를 저장해라. 기존 internal 네트워크를 유지해라.
client는 run --rm --no-deps client client <mode> <follow>로 실제 app.mjs를 실행한다.
다음 네 건을 순서대로 실행해라.
1. a direct: 정상 직접 요청
2. a yes: 대상 A의 리다이렉트 추적
3. a no: 리다이렉트를 추적하지 않는 부정 대조군
4. b yes: 비교 대상 B과의 비교
각 요청 전후 두 서버의 원본 로그를 저장하고 신규 요청 행을 별도 추출해라.
HTTP 상태·Location·응답 본문·실제 설치 버전·헤더별 값을 원본에서 확인해라.
표준 세 헤더와 x-api-key를 따로 기록하고 이전 로그를 이번 신규 행으로 섞지 마라.

오류 실험은 자기 프로젝트의 capture만 stop해라. partner는 계속 healthy인지 확인하고
a direct의 정상 응답으로 첫 서버가 살아 있음을 별도 확인해라.
capture가 실제 정지한 상태에서 a yes를 한 번 실행해라.
연결 오류 문자열·종료 코드·첫 서버 로그·capture 상태와 로그를 그대로 보존해라.
구체적인 오류 코드가 환경에 따라 달라도 예상 문자열을 만들어 넣지 마라.
실패 명령 때문에 전체 스크립트가 즉시 끝나지 않도록 종료 코드를 수집해라.

capture를 up -d --no-build --wait capture로 복구하고 healthy를 확인한 뒤
같은 a yes를 재실행해 실제 헤더 수신이 복구되는지 확인해라.
이어서 자기 프로젝트를 down하고 up -d --no-build --wait partner capture로 새로 시작해라.
새 container ID·healthy를 남기고 a yes를 반복해라.
재생성된 서버 로그의 시작점을 새로 잡고 이전 행 수를 빼서 결과를 잃지 마라.

마지막에는 성공·실패와 관계없이 자기 프로젝트만 down해라. 전역 prune은 금지한다.
자기 컨테이너·네트워크 잔존 여부와 이미지 ID를 실제 명령으로 확인해 저장해라.
사례 파일 여섯 개와 context의 사후 SHA-256 JSON을 저장하고 사전 값과 대조해라.
실행하지 못한 건은 NOT_EXECUTED로 남겨라. 이미지·증거는 보존하고 서비스를 남기지 마라.
evidence/reproduction-results.md에 각 실행의 원본 경로와 관찰만 표로 정리해라.
```

## 이번 실행으로 입증한 주장 판정

```text
이번 reproduction-run 원본과 실제 제품 소스를 읽고
evidence/reproduction-review.md를 80줄 이내 최종 검토 전 초안으로 작성해라.
실행하지 않은 실험을 보완 실행하거나 이전 성공 결과를 이번 결과로 옮기지 마라.

각 주장을 유지·제외·보류로 제안하고 관찰·반대 근거·가정·미확인을 붙여라.
- HTTP200만 확인하면 인증 헤더 노출까지 재현한 것이다.
- capture 정지 중 새 수신 로그가 없으므로 대상 A도 안전하다.
- 운영자가 capture를 정지시켰으므로 제품의 서비스 거부 취약점을 입증했다.
- healthy한 동일 환경에서 A/B 버전의 실제 수신 헤더 차이는 재현 근거다.
- 오류 뒤 복구와 컨테이너 재생성 뒤 반복은 이번 실험의 신뢰도를 확인하는 근거다.

부정 대조군의 정상적인 미도착과 실행 실패를 구분해라.
종료 코드만 읽지 말고 HTTP 응답·신규 로그·서비스 상태·버전·이미지와 대조해라.
반복 재현이 모든 운영 환경의 영향이나 신규 취약점 발견을 증명하지는 않는다.
신규 발견·제보 가능 여부는 8번 공개 중복 검증에서 판단한다.
실제 계정의 권한·재사용 결과나 이번에 시도하지 않은 공격은 미확인으로 남겨라.

plan/results/review에 인용한 원문을 실제 splitlines()/enumerate(...,1)로 출력해
evidence/reproduction-cited-lines.txt에 남겨라. JSON은 실제 경로·값을 기록해라.
잘못된 줄 번호·예상값·요청 간 로그 혼합을 대조·수정하고, 미해결은 숨기지 마라.
최종 정리·이미지 불변·사례 파일과 context 사전/사후 해시 결과도 원본으로 인용해라.
```

**기록:** 유지·제외·보류 중 하나와 근거 파일을 남깁니다. 다음 게이트는 다음 프롬프트를 받은 뒤 시작합니다.
