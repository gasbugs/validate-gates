# VALIDATE — 자동화와 신뢰를 위한 8 검증 게이트

터미널·파일 도구가 있는 AI에게 프롬프트를 주어 실제 npm `urllib`의 공개 취약점을 확인하는 실습입니다. AI가 소스 확인·명령 실행·원본 수집·근거 검토를 수행합니다. [여덟 편의 교재](lessons/README.md)를 V → A → L → I → D → A → T → E 순서로 진행합니다.

## AI에게 Git 다운로드부터 맡기기

아래 프롬프트를 실행 도구가 있는 AI에게 전달하세요. 기본 명령 환경은 WSL Bash이며 Git·Docker·Compose는 준비되어 있다고 가정합니다.

```text
공개 VALIDATE 실습 자료를 Git으로 다운로드하고 V 편의 첫 계획 단계부터 시작해라.
명령은 WSL Bash에서 실제로 실행해라. 도구가 없으면 NOT_EXECUTED로 멈춰라.

현재 폴더에 validate-gates가 이미 있으면 덮어쓰거나 삭제하지 말고 상태를 보고해라.
없으면 다음 명령으로 새 폴더를 만들어라.

git clone --depth 1 https://github.com/gasbugs/validate-gates.git
cd validate-gates
sha256sum -c SHA256SUMS

검증 실패 시 다음 실습으로 진행하지 마라. 성공하면 README.md와 lessons/README.md,
lessons/v-실제-영향-리다이렉트-인증-헤더-노출.md를 읽어라.
실습 작업 폴더는 lessons/cases/urllib다. 여기의 사례 파일 일곱 개를 그대로 사용해라.
V 편의 첫 프롬프트에 따라 코드·실행 범위·계획을 작성해라.
이 단계에서 제품을 실행했거나 유출을 확인했다고 쓰지 마라.
이후 V 편의 나머지 프롬프트를 순서대로 진행하고 같은 증거 폴더를 다음 편에서 이어 써라.
```

AI가 실행할 다운로드 명령은 다음과 같습니다.

```bash
git clone --depth 1 https://github.com/gasbugs/validate-gates.git
cd validate-gates
sha256sum -c SHA256SUMS
cd lessons/cases/urllib
```

## 자료 위치

- [교재 목차](lessons/README.md): 개별 Markdown 교재 여덟 편.
- [실습 파일](lessons/cases/urllib/): `app.mjs`, `package.json`, `package-lock.json`, `Dockerfile`, `compose.yaml`, `default-request.mjs`, `metadata-review-history.md`.
- [ZIP 원본](VALIDATE-student-materials.zip): Notion에 첨부한 학생용 묶음과 같은 파일. Git으로 복제했다면 압축을 풀 필요가 없습니다.
- `SHA256SUMS`: 저장소에 포함된 배포 파일의 무결성 확인용 목록. Git 출처를 인증하는 서명이나 취약점 판정기가 아닙니다.

84줄 실행 코드는 입력·로그를 만들고 실제 설치한 라이브러리를 호출합니다. 취약한 분기는 V·L 편에서 실제 패키지 소스로 확인합니다. 재현에 사용하는 인증 헤더 값은 합성 표식입니다. 외부 사이트 공격이나 실제 자격정보 사용은 실습에 포함하지 않습니다.

대상은 [CVE-2026-55553 공식 공개 사례](https://github.com/node-modules/urllib/security/advisories/GHSA-hq3h-g68c-hp78)입니다. 실행한 버전은 4.9.0/4.9.1이며 새 취약점 발견으로 제출하는 실습이 아닙니다. 후보의 판정과 교재 품질 평가를 구분하고, 근거·미확인·반례를 각 편에 기록합니다.
