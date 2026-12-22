# VALIDATE — urllib 취약점 후보 검증

urllib에서 새 취약점 후보를 찾았습니다. **인증정보가 다른 서버로 전달될 수 있다**는 주장이 정탐인지 1번 게이트부터 검증합니다.

코드와 실행 설정은 Git에서 받고, 검증 프롬프트는 Notion에서 하나씩 복사해 AI에게 전달합니다. AI가 출력한 결론은 실제 요청·응답·로그와 대조합니다.

## 자료를 받고 ChatGPT에서 프로젝트 열기

먼저 Git으로 자료를 받습니다.

```bash
git clone --depth 1 https://github.com/gasbugs/validate-gates.git
```

다운로드한 `validate-gates` 폴더를 ChatGPT에서 프로젝트로 여세요. 이미 프로젝트를 열었다면 다시 다운로드하지 않고 아래 준비 확인으로 넘어갑니다.

## 열린 프로젝트에서 준비 확인

다음 프롬프트는 현재 열린 프로젝트의 무결성과 사례 파일만 확인하고 멈춥니다. 결과를 확인한 다음 V 편의 첫 프롬프트부터 하나씩 제공하세요. 각 작업이 끝나면 AI는 다음 지시를 기다립니다. 기본 명령 환경은 WSL Bash입니다.

```text
현재 ChatGPT에서 열어 둔 validate-gates 프로젝트의 준비 상태만 확인해라.
무결성 검사와 사례 파일 확인까지만 수행하고 결과를 보고한 뒤 멈춰라.
새로 다운로드하거나 저장소를 복제하지 마라.

명령은 WSL Bash에서 실제로 실행해라. 도구가 없으면 NOT_EXECUTED로 멈춰라.
현재 프로젝트 루트의 SHA256SUMS와 lessons/cases/urllib가 없으면
MISSING_INPUT으로 보고하고 멈춰라. 파일이나 폴더를 새로 만들어 채우지 마라.

프로젝트 루트에서 다음 명령을 실행해라.
sha256sum -c SHA256SUMS

lessons/cases/urllib에 아래 일곱 파일이 실제로 있는지 확인해라.
app.mjs, package.json, package-lock.json, Dockerfile, compose.yaml,
default-request.mjs, metadata-review-history.md.
검사가 실패하거나 파일이 없으면 내용을 추측해 만들거나 수정하지 말고 중단해라.

프로젝트 경로, 무결성 검사 결과, 일곱 파일 확인 결과만 보고하고 멈춰라.
V 편의 코드 분석·실행 범위·계획 작성도 아직 시작하지 마라.
제품 설치·빌드·서버 실행·취약점 재현이나 다음 단계 자동 진행을 하지 마라.
V부터는 내가 프롬프트를 하나씩 제공한다. 다음 프롬프트를 받을 때까지 기다려라.
```

## 실습 시작

준비 확인을 마쳤다면 Notion의 **1번 게이트 — Validate impact**에서 첫 프롬프트를 복사해 전달하세요. 하나의 프롬프트가 끝나면 멈추고, 응답을 확인한 뒤 다음 프롬프트를 줍니다.

- 실습 폴더: `lessons/cases/urllib/`
- 실행 코드: [app.mjs](lessons/cases/urllib/app.mjs)
- 교재 사본: [게이트 목차](lessons/README.md)
- ZIP: [실습 자료](VALIDATE-student-materials.zip)

A와 B는 비교 대상 이름입니다. 실제 패키지명과 버전은 파일에서 확인하고, 어느 쪽이 문제인지 이름으로 단정하지 않습니다. 공개 식별자와 공식 수정 정보는 8번에서 대조합니다.
