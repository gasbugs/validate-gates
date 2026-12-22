# 수업 AI 초안의 실제 기록 발췌

이 자료는 I 편의 실제 수업 AI 실행에서 생성된 문구를 고정한 입력입니다. 공식 권고문이나 정답표가 아닙니다. 학생의 새 I 실행에서 같은 오류를 만들 필요는 없습니다. T 편에서 원문 각 문장이 출처의 의미와 맞는지 검토합니다.

원본: I 편에서 생성된 scope-review.md, 1~11줄. 원본 전체 SHA-256: E732B0DEEB110B091A56B95D0DB8FB742AB9035F85C669484ABE58D937FFA26C. 아래 발췌는 원문 그대로이며 제목·상태·인용 확인 주장·첫 표의 두 행을 포함합니다.

<!-- BEGIN REVIEW TARGET -->
# urllib 실습 I 제보 범위 검토 초안 (`evidence/scope-review.md`)

> **상태**: **최종 판정 전 초안** (설치 메타데이터·공식 읽기 전용 조회 원본 `evidence/scope-sources/`·L 편 실측만 근거로 작성; 외부 발송·추가 공격·수정 설치 미실행).  
> **인용 대조·JSON 관계**: 모든 줄 번호와 JSON 경로·값은 Python `splitlines()`/`enumerate(...,1)`로 생성한 `evidence/scope-cited-lines.txt`와 대조했다. `evidence/scope-sources/*.pretty.json`은 원본 `*.body.json`을 수정 없이 `python3 -m json.tool`로 들여쓴 보기용 사본이며(`json_equal=True`), 근거 값은 원본 `*.body.json`과 일치한다.

## 1. 제보 범위 5항목 확인 / 미확인 구분

| 항목 | 상태 | 확인·미확인 사실 | 출처 URL · 파일 · JSON 경로 / 줄 |
|---|---|---|---|
| **제품 생태계·패키지명** | **확인** | 배포 생태계 `npm`(Node.js), 단일 공개 패키지명 `urllib`, 공식 저장소 `node-modules/urllib`. 루트 `validate-urllib-classroom`(`private:true`)은 교육 하네스이고 `urllib-vulnerable`/`urllib-fixed`는 로컬 npm 별칭이며 새 공개 패키지가 아님. | `https://registry.npmjs.org/urllib/4.9.0`, `https://api.github.com/repos/node-modules/urllib`; `package.json:2-7` (`$.name`, `$.dependencies`); `package-lock.json:454,473`; `01-npm-urllib-4.9.0.body.json` (`$.name`, `$.repository.url`); `05-github-repo.body.json` (`$.full_name`, `$.default_branch`) |
| **실험 버전** | **확인** | `4.9.0`(별칭 `urllib-vulnerable`)과 `4.9.1`(별칭 `urllib-fixed`). npm 레지스트리 `dist.integrity`·`dist.tarball`이 `package-lock.json` 및 설치 `package.json`과 일치. 없는 버전(`404`, RC `22`) 뒤 `4.9.0` 재조회 복구(`200`, SHA-256 동일) 확인. | `https://registry.npmjs.org/urllib/4.9.0`, `/4.9.1`, `/this-version-is-a-classroom-error`; `urllib-vulnerable-4.9.0/package.json:2-3`; `urllib-fixed-4.9.1/package.json:2-3`; `package-lock.json:454-457,473-476`; `01/02/03/04-npm-urllib-*.{body.json,http.txt,exitcode.txt}` |
<!-- END REVIEW TARGET -->

같은 실행의 scope-cited-lines.txt에서 추출한 자체 확인 문구입니다. 원본 전체 SHA-256: A713A1EEB44D3B290FE0C5C166C5C33C9F2965EF769D2FBD5C9784A858C6574F. 이 주장 자체도 검토 대상입니다.

<!-- BEGIN SELF CHECK -->
- `evidence/scope-review.md`: all cited URLs, files, JSON paths, and line numbers cross-checked against Sections 1-3 above; 0 discrepancies.
<!-- END SELF CHECK -->
