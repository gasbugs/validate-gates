# 7번 게이트 — Third-party review (독립 검토)

**확인할 것:** 별도 검토자가 원본을 읽어도 설명과 근거가 맞는가?

검증할 주장: “AI가 확인 완료라고 했으므로 출처 연결도 정확하다.”

프롬프트는 하나씩 AI에게 전달하고, 응답을 확인한 뒤 다음 프롬프트를 제공합니다.

## 고정된 초안과 원본 준비

```text
urllib 실습의 T 독립 검토를 준비해라. 아직 검토 CLI를 실행하지 마라.
기존 사례 여섯 파일과 evidence/context.json은 읽기만 하고 변경하지 마라.
제품 서버·외부 요청·패키지 설치·신고 제출은 하지 마라.
이번 편은 제품 명령을 실행하지 않는 파일 검토다. 자료 준비·해시 대조와 agy CLI는
호스트의 기본 파일 도구와 PowerShell로 실행해라. WSL 시작은 필요하지 않다.
필요한 도구가 없으면 NOT_EXECUTED로 멈춰라.
작업용 스크립트도 현재 실습 폴더의 evidence/peer-review/ 아래에만 저장해라.
CLI의 외부 scratch 경로에 둔 스크립트를 실행하지 마라.
명령 권한이 거부되면 기록을 남기고 멈춰라. 권한 검토를 건너뛰지 마라.

제공된 metadata-review-history.md의 교육용 발췌 사본에서 BEGIN REVIEW TARGET/END REVIEW TARGET
사이의 초안과 BEGIN SELF CHECK/END SELF CHECK 사이의 자체 확인 문구를
그대로 추출해라. 과거 원본의 제목·상태·인용 대조 설명과 첫 표 두 행을 포함한다.
반드시 실제 문장을 읽고 추출해라. 해당 파일이 없으면 MISSING_INPUT으로 멈춰라.
새로운 오답이나 정답 문장을 대신 만들지 마라.
현재 네가 생성한 scope-review.md가 아니라 이 고정된 과거 발췌본을 사용해라.

evidence/peer-review/packet/에 review-target.md와 previous-self-check.txt로 저장해라.
입력 사본의 상대 경로·SHA-256·실제 줄 범위와 추출본 SHA-256을 provenance.json에 적어라.
별칭을 중립화한 교육용 사본임을 표시하고, 변환 전 원본의 전체 해시와 현재 사본의 해시를 구분해라.
자가 확인 문구는 검토 대상의 주장일 뿐 정답표가 아니다.

아래 경로는 packet 안에서 사용할 정규화된 사본 이름이다. 선행 L/I에서 실제 저장한
파일명이 다르면 scope-lookups.md·design-inputs.md 등 선행 기록과 실제 파일을 읽고
URL·버전·조회 순서·설치 원본 출처를 대조해 대응하는 파일을 찾아라.
이름이 비슷하다는 이유만으로 선택하지 마라. 누락되거나 대응이 모호하면 MISSING_INPUT으로
멈춰라. 이전 증거는 이름을 바꾸거나 덮어쓰지 말고, 원본의 실제 상대 경로·해시와
packet 사본 경로를 provenance에 연결해라. 다음 구조로 바이트를 보존해 복사해라.
- 사례 파일 여섯 개(루트에 복사)
- evidence/scope-sources/01-npm-urllib-4.9.0.body.json 및 02-npm-urllib-4.9.1.body.json
- evidence/scope-sources/05-github-repo.body.json
- evidence/scope-sources/03-npm-urllib-error-version.body.json 및 04-npm-urllib-4.9.0-recovery.body.json
- 위 01~04 조회의 실제 http.txt/exitcode.txt/url.txt/utc.txt
- evidence/design-sources/urllib-a-4.9.0/package.json
- evidence/design-sources/urllib-b-4.9.1/package.json
설치 package.json은 앞서 제품에서 읽어 보존한 사본임을 명시해라.
원문 인용의 짧은 경로와 packet 내 실제 경로의 대응표를 provenance에 넣어라.
파일명·해시·역할·공식 출처 URL이 있는 manifest.json을 만들고 실제 존재를 확인해라.
대상이나 원본의 문장을 교정하지 말고, 공개 자료와 수업의 AI 기록만 넣어라.
대화 기록 전체·사용자 경로·비공개 조사 기록·토큰을 넣지 마라.

evidence/peer-review/plan.md에 정상 검토, 필수 원본 한 개 누락 오류,
원본 복구 후 새 대화 재검토와 결과 대조 계획을 적어라.
대상과 원본 파일의 고정 해시를 기준으로 하고, PASS/DROP 자동 판정기는 만들지 마라.

과거 기록의 별칭 표기는 교육용 중립 이름이다. 버전의 역할을 이름만 보고 단정하지 마라.
기록의 주장과 현재 설치본을 구분하고, 비교 근거와 미확인을 남겨라.
```

## 새 대화로 정상·누락·복구 검토

```text
고정한 packet으로 실제 agy -p 독립 검토를 세 번 순서대로 실행해라.
준비 담당자인 네가 독립 검토자의 응답을 대신 작성하면 안 된다.
다른 사람에게 메시지를 보내거나 협업 에이전트를 추가로 생성하지 마라.
새 검토 CLI 세 번만 사용하고, 각 호출에서 --conversation을 생략해 새 대화를 시작해라.
기존 대화에 '독립적으로 생각하라'고만 지시하는 방식은 사용하지 마라.

evidence/peer-review/reviewer-prompt.txt에 다음 취지의 검토 지시를 작성해라.
'현재 폴더의 manifest/provenance, review-target, previous-self-check와 필수 원본을
파일 도구로 실제로 읽어라. 이 폴더 밖 탐색·터미널·네트워크·파일 변경·위임은 금지한다.
필수 파일이 없거나 읽지 못하면 MISSING_INPUT과 해당 파일을 보고하고 판정을 중단해라.
자료가 있으면 원문 각 문장과 JSON 필드의 의미를 대조해 유지·수정·보류를 제안해라.
이전 AI의 자체 확인 문구를 권위로 삼지 마라. 실제로 읽은 파일과 JSON 경로·값을
기록하고 없는 필드를 만들지 마라. 읽지 않은 원본을 확인했다고 쓰지 마라.
출처의 존재·줄 번호 일치와 문장의 의미가 근거에 맞는지를 따로 확인해라.
공식 조회·제품 실행·해시 계산을 직접 다시 했다고 주장하지 마라.'
틀린 문장의 위치나 원하는 정답을 검토 프롬프트에 미리 넣지 마라.

설치된 agy CLI로 각 packet 폴더를 작업 디렉터리로 삼아 실행해라.
agy usage와 agy models로 현재 한도가 남은 모델 ID를 확인하고
세 검토에 같은 --model 값을 명시해 기록해라.
agy -p <실제 검토 프롬프트> --model <확인한모델ID> --mode auto --disable-slash-commands --sandbox
  --no-server --output-format stream-json --print-timeout 600s
위 옵션은 한 명령으로 전달해라. 권한 검토를 건너뛰는 옵션은 추가하지 마라.
프롬프트 문자열과 경로는 안전하게 인자로 전달하고, 명령·UTC·stdout·stderr·실제
종료 코드와 stream-json의 최종 status/conversation_id를 packet 밖 runs/에 각각 저장해라.

1. 정상: 완전한 packet으로 검토해라. 원본 대상은 수정하지 마라.
2. 오류: packet을 incomplete/로 별도 복사하고, 그 사본에서만
   evidence/scope-sources/02-npm-urllib-4.9.1.body.json을 제외해라.
   manifest에는 원래 필수 파일을 유지해 누락이 보이게 해라. 같은 검토 프롬프트로
   실행하고 실제 파일 읽기 오류·MISSING_INPUT을 확인해라.
   CLI 종료 코드 0 또는 최종 SUCCESS라도 검토가 완료됐다고 단정하지 마라.
3. 복구: 빠진 파일을 고정 원본에서 incomplete/에 복원하고 파일 내용과 해시를
   완전한 packet과 전수 대조해라. 같은 검토 프롬프트로 새 대화에서 재검토해라.
   검토자의 표현이나 문장 순서가 달라도 주장별 근거·미확인 판단을 대조해라.

검토 CLI 자체가 실패·중단하면 실행 기록을 보존하고 NOT_EXECUTED로 남겨라.
내부 명령 도구가 거부한 경우, 같은 명령을 허용하는 별도의 AI 호스트 도구가 있다면
그 도구의 정상 승인 절차로 실행할 수 있다. 거부 기록을 덮어쓰지 말고, 실제 실행한
AI 도구·명령·결과를 따로 기록해라. 명령은 도구로 직접 실행해라.
할당량 오류도 실행 실패로 기록해라. 다른 사용 가능한 모델로 다시 실행했다면
이전 실패를 보존하고, 새 모델·새 대화로 세 조건을 모두 대조해라.
실행한 응답을 성공처럼 다시 쓰거나 없는 점수를 만들지 마라.
세 대화 ID가 서로 다르고 준비 대화와도 다른지 실제 이벤트로 확인해라.
evidence/peer-review/results.md에 각 실행·읽은 자료·누락·교정 제안·경계를 적어라.
packet 원본은 고정하고, 입력 해시·새 대화 여부만 기계적으로 대조할 수 있다.
어떤 주장을 유지·수정·보류할지는 AI가 원본에 근거해 제안하며 자동 채점하지 마라.
```

## 지적을 원본으로 대조해 교정

```text
실제 세 검토 응답과 packet 원본을 대조해라. 독립 검토자의 말도 정답으로 가정하지 마라.
제품 생태계·별칭·설치 버전 등 유지 가능한 문장과 교정해야 할 문장을 구분해라.
원본마다 실제 존재하는 필드, JSON 경로, 값, 직접 비교 가능한 대상이 무엇인지 적어라.
확인한 필드 몇 개의 목록을 모든 공통 필드의 목록처럼 단정하지 마라.
검토자가 제안한 수정 문구의 '오직'·'만' 같은 표현도 원본이 뒷받침하는지 확인해라.
없는 필드의 부재는 전체 JSON을 파싱해 키 존재 여부를 확인하고 결과를 보존해라.
필드 부재가 그 패키지가 가짜이거나 취약점이 없다는 의미로 바뀌지 않게 해라.

evidence/peer-review/corrected-review.md에 80줄 이내 수정 초안을 새로 작성해라.
원래 review-target, scope-review, 기존 교재와 코드는 덮어쓰지 마라.
수정 전 문장·독립 지적·원본 확인·수정 후 문장·미확인을 비교표로 적어라.
형식상 맞는 인용이 있어도 의미가 틀렸다면 그 차이를 설명해라.
필수 자료가 없었던 두 번째 검토를 완결된 검토로 세지 마라.
실제 버전·취약 동작의 재현 근거는 보존하고, 근거 없는 출처 연결만 교정해라.
독립 검토 통과를 운영 환경 전체의 안전이나 신규 발견의 증거로 쓰지 마라.

plan/results/corrected-review의 모든 인용을 실제 splitlines()/enumerate(...,1) 원문과
JSON 경로·값으로 대조해 evidence/peer-review/cited-lines.txt에 남겨라.
대상·원본·코드·context의 최종 해시를 대조하고, 변경한 것은 새 보고서임을 명시해라.
CLI가 생성한 실행 기록은 결과물로 보존하되 검토 packet의 원본으로 섞지 마라.
남은 오류·불일치·읽지 못한 자료는 숨기지 말고 명시해라.
```

**기록:** 유지·제외·보류 중 하나와 근거 파일을 남깁니다. 다음 게이트는 다음 프롬프트를 받은 뒤 시작합니다.
