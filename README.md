# VALIDATE — urllib 취약점 후보 검증

1번 게이트는 AI의 주장을 직접 확인하는 로컬 컨테이너 실습입니다. **실행 대상은 Node.js npm urllib 4.9.1**입니다.

## 프로젝트 준비

새로 받는 경우에만 복제합니다.

```bash
git clone --depth 1 https://github.com/gasbugs/validate-gates.git
```

이미 프로젝트를 받았다면 그 폴더를 사용하세요. 최신 교재가 필요한 경우 프로젝트 루트에서 `git pull --ff-only`로 반영합니다. 로컬 수정과 충돌하면 덮어쓰지 말고 멈춥니다.

준비 확인을 AI에게 맡기는 경우 아래 지시만 전달합니다. 이 단계에서 실습을 시작하지 않습니다.

```text
현재 열어 둔 validate-gates 프로젝트의 준비 상태만 확인해라.
새로 다운로드하거나 저장소를 복제하지 마라. 명령은 WSL Bash에서 실행해라.
도구가 없으면 NOT_EXECUTED로 멈춰라.

프로젝트 루트에서 sha256sum -c SHA256SUMS를 실행해라.
manual-impact-lab에 package.json, package-lock.json, Dockerfile, compose.yaml,
server.mjs, request.mjs, README.md가 있는지 확인해라.
package.json과 lock에 npm urllib 4.9.1이 설정돼 있는지 읽기만 해라.
파일이 없거나 검사에 실패하면 MISSING_INPUT 또는 실제 오류를 보고해라.
파일을 새로 만들어 채우거나 수정하지 마라.

프로젝트 경로·검사 결과·버전 확인 결과만 보고하고 멈춰라.
빌드·설치·컨테이너 기동·요청 전송·게이트 판정은 아직 수행하지 마라.
1번 게이트부터 내가 명령을 하나씩 직접 실행한다. 다음 지시를 기다려라.
```

## 1번 게이트 시작

[Validate impact 교재](lessons/v-실제-영향-리다이렉트-인증-헤더-노출.md)를 열고 첫 명령부터 하나씩 직접 실행하세요.

- 실행 폴더: [manual-impact-lab](manual-impact-lab/)
- 실행 버전: **npm urllib 4.9.1**
- 실습 대상: 컨테이너 내부의 partner·capture만 사용
- 네트워크: 내부 전용, 호스트 공개 포트 없음
- 기록 위치: `manual-impact-lab/evidence/`
- [나머지 게이트 목차](lessons/README.md)

이번 수동 교재는 1번 게이트만 다룹니다. 2~8번의 기존 AI 실행 자료와 증거를 자동으로 섞거나 다음 게이트를 시작하지 않습니다.
