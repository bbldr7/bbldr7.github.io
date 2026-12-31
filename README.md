# bbldr.log

문제를 발견하고, 직접 만들고, 그 과정에서 배운 것들을 기록하는 개인 블로그입니다. Astro와 GitHub Pages를 사용합니다.

## 1. 설치와 확인

개인 PC에서 Node.js 24 LTS와 npm, Git을 설치합니다. VS Code 터미널 또는 PowerShell에서 이 폴더를 열어 다음을 실행합니다.

```powershell
node --version
npm.cmd --version
git --version
npm.cmd install
npm.cmd run dev
```

터미널이 표시하는 로컬 주소(보통 `http://localhost:4321`)를 브라우저에서 엽니다. `Ctrl+C`로 서버를 종료합니다. `npm.cmd test`와 `npm.cmd run build`로 테스트와 배포 파일 생성을 확인합니다. `npm install`로 만들어지는 `package-lock.json`은 Git에 포함합니다. Windows PowerShell에서 npm.ps1 실행이 제한되는 경우 보안 설정을 변경하지 않고 npm.cmd를 사용합니다.

## 2. 새 GitHub 저장소 만들기

GitHub의 New repository에서 `bbldr7.github.io`라는 공개 저장소를 만듭니다. 사용자 사이트용 이름이므로 주소는 `https://bbldr7.github.io/`가 됩니다. 추가 README/라이선스/gitignore를 선택하지 않고 빈 저장소로 생성합니다. 기존 TagFlow 저장소에는 연결하지 않습니다.

공개 저장소에는 소스뿐 아니라 과거 커밋도 공개됩니다. `draft: true`는 웹사이트에 글이 표시되지 않게 할 뿐, 저장소의 파일을 숨기지 않습니다. 비공개 원고나 사내 자료는 저장소 밖에서 보관하세요. `drafts/` 폴더는 Git이 무시하도록 설정되어 있습니다.

## 3. 로컬 파일과 GitHub 연결하기

공개해도 되는 파일만 남았는지 확인한 다음 실행합니다.

```powershell
git init -b main
git status
git add .
git diff --cached --stat
git diff --cached
git commit -m "Initialize bbldr blog"
git remote add origin https://github.com/bbldr7/bbldr7.github.io.git
git remote -v
git push -u origin main
```

Git의 이름/이메일 설정 또는 인증이 필요할 수 있습니다. 공개 커밋의 이메일은 GitHub의 비공개 이메일 옵션을 확인하세요.

## 4. Pages 배포

저장소의 Settings → Pages → Build and deployment → Source에서 GitHub Actions를 선택합니다. Actions 탭에서 `Deploy blog to GitHub Pages` 실행 결과를 확인합니다. 첫 푸시가 설정 전이었다면 Run workflow로 다시 실행합니다. 성공하면 Pages에 표시된 주소에서 확인합니다.

## 5. 글 발행하기

### 비공개 원고 작성 및 실제 화면 미리보기

`drafts/`에 Markdown 원고를 만듭니다. 이 폴더의 원고는 Git에서 무시되며(빈 폴더 표시 파일만 제외), 공개 사이트의 글 컬렉션에 포함되지 않습니다.

`npm.cmd run dev`를 실행하고 `http://localhost:4321/preview/`를 열면 로컬 원고와 발행 전 글을 실제 본문 디자인으로 확인할 수 있습니다. 상단의 Preview 메뉴는 로컬 개발 환경에서만 표시되며, 프로덕션 빌드에서는 Preview 경로를 생성하지 않습니다.

발행할 준비가 되면 공개 승인된 원고를 `src/content/posts/`로 복사하고 아래 발행 설정을 적용하세요. 미리보기와 다르게 공개 사이트에는 예정된 시각이 지난 글만 나타납니다.

`src/content/posts/example.md`를 참고해 공개가 승인된 Markdown 글을 추가합니다. 파일 이름이 주소가 됩니다. `draft: false`이고 발행 시각이 지났을 때만 사이트에 나타납니다. 발행할 때는 `npm.cmd test`와 `npm.cmd run build`를 먼저 실행하고 변경 내용을 검토한 뒤 커밋/푸시합니다.

```yaml
---
title: "글 제목"
description: "한두 문장으로 소개합니다."
date: 2027-01-03
publishAt: "2027-01-03T18:15:00+09:00"
category: "Build Log"
series: "시리즈 이름"
seriesOrder: 1
draft: false
---
```

- **즉시 발행:** `draft: false`로 설정하고 오늘 또는 과거의 `date`를 입력합니다. 별도 예약 시각이 필요 없으면 `publishAt`을 생략합니다.
- **예약 발행:** `publishAt`에 한국 시간(+09:00)을 포함한 미래 시각을 넣고 `draft: false`로 설정합니다. GitHub Actions에는 `Asia/Seoul`을 지정해 일요일 18:15부터 23:45까지 30분 간격 및 월요일 08:15에 확인합니다. 예약 시각이 지난 뒤 성공한 배포부터 글이 표시됩니다. GitHub 자체의 예약 실행 지연은 발생할 수 있으므로 정확한 분 단위 발행은 보장되지 않습니다. 다른 요일이나 시간에는 워크플로를 수동 실행하거나 스케줄을 조정하세요.
- **중복 배포 방지:** 예약 실행 및 외부 스케줄러의 `check_only` 실행에서는 현재 공개된 글 목록과 코드 버전을 빌드 결과와 비교해 변경이 있을 때만 배포합니다. 비교 정보를 읽을 수 없으면 발행 누락을 방지하기 위해 배포합니다. 일반적인 수동 실행과 푸시는 항상 배포합니다.
- **임시 저장:** `draft: true`인 글은 웹사이트에서 보이지 않습니다.
- **시리즈:** 같은 시리즈 이름과 각 편의 순서를 `series`, `seriesOrder`로 지정합니다. Journal에 발행된 글만 묶어서 표시하고 본문 아래에 시리즈 목차와 이전·다음 편을 표시합니다.
- **수정일:** `updatedAt`을 지정하면 본문 헤더에 표시됩니다.

실제 비공개 초안, 회사·고객사 정보나 원본 스크린샷은 저장소에 넣지 마세요. `draft: true` 파일도 공개 저장소에서 누구나 읽을 수 있습니다.

### 이미지와 캡션

`drafts/images/tagflow-01/before.png`처럼 원고에 대응하는 이미지 폴더를 만듭니다. `drafts/tagflow-01.md`에서 상대 경로로 삽입합니다.

```markdown
![기존 업무 화면](./images/tagflow-01/before.png)
```

이미지는 기본적으로 가운데 정렬되고 본문 너비를 넘지 않습니다. 크기를 고르거나 캡션을 추가하려면 다음처럼 작성합니다. Markdown 이미지 앞뒤의 빈 줄을 유지하세요.

```markdown
<figure class="image-medium">

![초기 TagFlow 화면](./images/tagflow-01/before.png)

<figcaption>TagFlow 초기 프로토타입</figcaption>
</figure>
```

- `image-large`: 본문 너비의 최대 100%
- `image-medium`: 본문 너비의 최대 70% (작은 화면에서 90%)
- `image-small`: 본문 너비의 최대 40% (작은 화면에서 65%)

탈고한 원고와 공개 가능한 이미지 폴더를 함께 `src/content/posts/`에 복사하면 동일한 상대 경로를 사용할 수 있습니다.

## 6. 독립적인 백업 예약 실행 (Cloudflare Workers, 연결 선택 사항)

GitHub 자체 예약 실행이 늦어져도 외부 Cron Trigger가 `pages.yml`을 API로 시작할 수 있도록 `scheduler/`를 준비했습니다. Cloudflare에 배포하고 인증 정보를 설정하기 전까지는 외부 백업이 작동하지 않습니다. 개발 PC는 예약 시점에 켜둘 필요가 없습니다.

- GitHub 기본 예약 확인: 일요일 18:15–23:45, 30분 간격 + 월요일 08:15 KST
- 외부 백업 예약 확인: 일요일 18:20–23:50, 30분 간격 + 월요일 08:20 KST
- 외부 실행은 `check_only: true`로 발행 여부를 확인하며, 이미 배포된 사이트와 동일하면 건너뜁니다.
- 외부 서버가 요청해도 실제 빌드와 배포는 GitHub Actions에서 실행되므로 GitHub 실행 큐가 지연되면 여전히 늦어질 수 있습니다.

연결하려면 먼저 새 워크플로를 GitHub에 푸시한 뒤, Cloudflare 계정에 로그인하고 [GitHub fine-grained personal access token](https://github.com/settings/personal-access-tokens/new)을 만듭니다. 토큰은 **bbldr7/bbldr7.github.io 저장소 한 곳에만**, Repository permissions의 **Actions: Read and write** 권한만 허용하고 만료일을 지정합니다. 다른 권한은 추가하지 않습니다. 토큰 값은 채팅, 코드, 터미널 명령의 인수, Git에 붙여넣지 않습니다.

Cloudflare 계정/권한 및 요금제를 확인한 후 블로그 폴더에서 실행합니다. Wrangler 설치 및 로그인에 사용자 확인이 필요할 수 있습니다.

```powershell
npx.cmd wrangler login
npx.cmd wrangler deploy --config scheduler/wrangler.jsonc
npx.cmd wrangler secret put GITHUB_TOKEN --config scheduler/wrangler.jsonc
```

마지막 명령의 비공개 입력 프롬프트에 토큰을 직접 입력합니다. Worker에는 공개 HTTP 엔드포인트가 없으며 Cron Trigger만 사용합니다. 토큰이 만료되면 최소 권한의 새 토큰으로 Secret을 갱신해야 합니다. 연결 후 Cloudflare의 Cron Trigger 실행 기록 및 GitHub Actions의 `workflow_dispatch` 실행 기록을 확인해야 실제 백업 연결이 검증됩니다.

## 구조

- `src/pages/`: 홈, 저널, 소개 페이지
- `src/content/posts/`: 공개 가능한 Markdown 원고
- `src/styles/global.css`: 공통 디자인
- `.github/workflows/pages.yml`: GitHub Pages 자동 배포 설정
- `drafts/`: Git에 포함되지 않는 로컬 원고 (개발 서버 Preview 메뉴에서 확인)
- `scripts/check-deployment.mjs`: 예약 실행의 중복 배포 확인
- `scheduler/`: 외부 백업 예약 실행용 Worker 및 설정 (외부 서비스에 배포해야 작동)

## 현재 검증 상태

로컬에서 Astro 설치, 개발 서버 실행, 프로덕션 빌드를 확인했습니다. GitHub Pages 배포와 예약 배포 실행은 공개 저장소를 생성하고 Pages를 설정한 후 검증해야 합니다.

### 의존성 보안 업데이트

초기 npm audit에서 SVGO 하위의 css-what 및 domutils 취약점이 보고되었습니다. Astro를 강제 다운그레이드하는 `npm audit fix --force` 대신 `package.json`의 SVGO 범위에 수정 버전을 지정하고 css-select 7로 함께 업데이트했습니다. 2026-12-30에 새 의존성 설치, npm audit 취약점 0건, 테스트 7건 통과, 프로덕션 빌드 성공을 확인했습니다. 이 override는 상위 라이브러리의 공식 의존성이 안전한 버전으로 업데이트되면 재검토합니다.
