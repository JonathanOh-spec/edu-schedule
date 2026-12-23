# 공개하기 전에 볼 것

웹페이지는 사람이 버전을 골라 배포 워크플로를 실행할 때만 공개됩니다. 버전은 `v1.0.0`처럼 커밋에 붙인 태그 이름입니다.

## 배포 전 점검표

공개할 때마다 다섯 가지를 모두 확인합니다. 하나라도 걸리면 공개하지 않습니다.

- [ ] **`main`의 검사 통과**: 아래 명령의 맨 위 줄이 `completed success`이고, 공개할 커밋의 검사인지 봅니다.

  ```text
  gh run list --workflow test.yml --branch main --limit 3
  ```

- [ ] **화면 직접 확인**: 최신 `main`을 받아 `index.html`을 브라우저로 엽니다. 날짜 선택, 강좌 이름, 전체 보기가 맞게 움직이는지 봅니다. `git status --short`에 나오는 파일은 커밋되지 않아 공개되지 않으니, 아무것도 나오지 않을 때 확인합니다.
- [ ] **휴대전화 확인**: 브라우저에서 `F12`를 누르고 `Ctrl`+`Shift`+`M`을 눌러 휴대전화 크기로 봅니다. 글자가 잘 보이고 표가 화면 밖으로 잘리지 않는지 봅니다. 공개한 뒤 실제 휴대전화로도 한 번 엽니다.
- [ ] **비밀 값과 개인정보 확인**: 비밀번호, 토큰, 실제 사람의 이름이나 연락처가 없는지 봅니다. 저장소도 공개되어 있으므로 웹페이지에 나오는 파일만 보지 말고 바뀐 파일을 모두 봅니다.
- [ ] **되돌릴 버전 확인**: 지금 공개된 버전의 태그 이름을 적어 둡니다. 문제가 생기면 이 버전으로 되돌립니다. 태그는 아래 명령으로 봅니다.

  ```text
  git fetch --tags
  git tag --sort=-creatordate
  ```

  처음 공개할 때는 되돌릴 태그가 없습니다. 지금 공개된 커밋에 먼저 태그를 붙여 올려 둡니다.

## 공개하는 명령

예: `v1.1.0`을 공개합니다. 이미 쓴 버전 이름은 다시 쓰지 않습니다.

1. 점검한 `main`에 태그를 붙여 올립니다. 태그만 올려서는 공개되지 않습니다.

   ```text
   git switch main
   git pull
   git tag v1.1.0
   git push origin v1.1.0
   ```

2. 그 버전을 공개합니다. `--ref main`은 `main`에 있는 워크플로를 쓴다는 뜻이고, 공개되는 것은 `version`에 적은 태그입니다.

   ```text
   gh workflow run deploy.yml --ref main -f version=v1.1.0
   ```

3. 결과를 봅니다. `completed success`가 나오면 <https://jonathanoh-spec.github.io/edu-schedule/>을 열어 확인합니다. 실패하면 이전 페이지가 그대로 남아 있습니다.

   ```text
   gh run list --workflow deploy.yml --limit 1
   ```

## 되돌리는 명령

예: `v1.1.0`에 문제가 있어 `v1.0.0`으로 되돌립니다. 새 태그를 만들지 않고, 점검할 때 적어 둔 이전 버전을 다시 공개합니다.

```text
gh workflow run deploy.yml --ref main -f version=v1.0.0
gh run list --workflow deploy.yml --limit 1
```

웹페이지만 되돌아가고 `main`의 코드는 그대로입니다. 원인을 고친 뒤에는 `v1.1.1`처럼 새 버전으로 공개합니다.
