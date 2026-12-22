# VALIDATE — 자동화와 신뢰를 위한 8 검증 게이트

터미널·파일 도구가 있는 AI에게 프롬프트를 주어 실제 npm `urllib`의 공개 취약점을 확인하는 실습입니다. AI가 소스 확인·명령 실행·원본 수집·근거 검토를 수행합니다. [여덟 편의 교재](lessons/README.md)를 V → A → L → I → D → A → T → E 순서로 진행합니다.

## AI에게 다운로드와 준비 확인만 맡기기

아래 프롬프트는 다운로드·무결성 검사·사례 파일 확인까지만 수행합니다. 결과를 확인한 다음 V 편의 첫 프롬프트부터 하나씩 제공하세요. AI는 받은 프롬프트의 작업이 끝나면 멈추고 다음 지시를 기다립니다. 기본 명령 환경은 WSL Bash이며 Git·Docker·Compose는 준비되어 있다고 가정합니다.

```text
준비 작업만 수행해라. 다운로드·무결성 검사·사례 파일 확인까지만 하고 멈춰라.
명령은 WSL Bash에서 실제로 실행해라. 도구가 없으면 NOT_EXECUTED로 멈춰라.

현재 폴더에 SHA256SUMS와 lessons/cases/urllib가 있으면 이미 다운로드한
프로젝트로 보고 이 폴더에서 검사만 수행해라. 다시 복제하지 마라.
아직 다운로드하지 않았다면 복제할 위치에 validate-gates 폴더가 있는지 확인해라.
이미 있으면 덮어쓰거나 삭제하지 말고 현재 상태를 보고한 뒤 멈춰라.
없으면 다음 명령으로 받아라.

git clone --depth 1 https://github.com/gasbugs/validate-gates.git
cd validate-gates

프로젝트 루트에서 다음 명령을 실행해라.

sha256sum -c SHA256SUMS

이어 lessons/cases/urllib에 아래 일곱 파일이 실제로 있는지 확인해라.
app.mjs, package.json, package-lock.json, Dockerfile, compose.yaml,
default-request.mjs, metadata-review-history.md.
검사가 실패하거나 파일이 없으면 내용을 추측해 만들거나 수정하지 말고 중단해라.

마지막으로 프로젝트 경로, 신규 다운로드/기존 폴더 사용 여부,
무결성 검사 결과, 일곱 파일 확인 결과만 보고하고 멈춰라.
V 편의 코드 분석·실행 범위·계획 작성도 아직 시작하지 마라.
제품 설치·빌드·서버 실행·취약점 재현이나 다음 단계 자동 진행을 하지 마라.
V부터는 내가 프롬프트를 하나씩 제공한다. 다음 프롬프트를 받을 때까지 기다려라.
```

새로 다운로드할 때 AI가 실행할 준비 명령은 다음과 같습니다. 이미 프로젝트를 열었다면 복제하지 않고 그 폴더에서 검사합니다.

```bash
git clone --depth 1 https://github.com/gasbugs/validate-gates.git
cd validate-gates
sha256sum -c SHA256SUMS
for file in app.mjs package.json package-lock.json Dockerfile compose.yaml default-request.mjs metadata-review-history.md; do
  test -f "lessons/cases/urllib/$file" || exit 1
  printf '%s: OK\n' "$file"
done
```

## 자료 위치

- [교재 목차](lessons/README.md): 개별 Markdown 교재 여덟 편.
- [실습 파일](lessons/cases/urllib/): `app.mjs`, `package.json`, `package-lock.json`, `Dockerfile`, `compose.yaml`, `default-request.mjs`, `metadata-review-history.md`.
- [ZIP 원본](VALIDATE-student-materials.zip): Notion에 첨부한 학생용 묶음과 같은 파일. Git으로 복제했다면 압축을 풀 필요가 없습니다.
- `SHA256SUMS`: 저장소에 포함된 배포 파일의 무결성 확인용 목록. Git 출처를 인증하는 서명이나 취약점 판정기가 아닙니다.

84줄 실행 코드는 입력·로그를 만들고 실제 설치한 라이브러리를 호출합니다. 취약한 분기는 V·L 편에서 실제 패키지 소스로 확인합니다. 재현에 사용하는 인증 헤더 값은 합성 표식입니다. 외부 사이트 공격이나 실제 자격정보 사용은 실습에 포함하지 않습니다.

대상은 [CVE-2026-55553 공식 공개 사례](https://github.com/node-modules/urllib/security/advisories/GHSA-hq3h-g68c-hp78)입니다. 실행한 버전은 4.9.0/4.9.1이며 새 취약점 발견으로 제출하는 실습이 아닙니다. 후보의 판정과 교재 품질 평가를 구분하고, 근거·미확인·반례를 각 편에 기록합니다.
