// 클로드가 git commit을 하려고 하면 먼저 테스트를 실행하고, 실패하면 커밋을 막는다.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// 명령이 시작되는 자리: 맨 앞, 줄바꿈, 또는 ; & | ( { 바로 뒤. 앞에 붙는 환경 변수(A=1)는 건너뛴다.
const START = String.raw`(?:^|[\n;&|({])\s*(?:\w+=\S*\s+)*`;
// git, git.exe, 따옴표로 감싼 "C:\...\git.exe"를 모두 찾는다.
const GIT = String.raw`(?:"(?:[^"\n]*[\\/])?git(?:\.exe)?"|(?:[^\s"';&|]*[\\/])?git(?:\.exe)?)`;
// git과 commit 사이에 오는 옵션. -C 폴더, -c 이름=값처럼 값이 따로 붙는 것도 있다.
const WITH_VALUE = String.raw`(?:[Cc]|-git-dir|-work-tree|-namespace)\s`;
const VALUE = String.raw`(?:"[^"]*"|'[^']*'|[^\s"'])+`;
const OPTIONS = String.raw`(?:\s+-${WITH_VALUE}\s*${VALUE}|\s+-(?!${WITH_VALUE})\S+)*`;
const GIT_COMMIT = new RegExp(String.raw`${START}${GIT}${OPTIONS}\s+commit(?=$|[\s;&|)}])`, 'i');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const command = input.tool_input?.command ?? '';

if (GIT_COMMIT.test(command)) {
  // 윈도우의 npm은 npm.cmd라서 shell을 거쳐야 실행된다.
  const result = spawnSync('npm test', {
    cwd: path.join(__dirname, '..', '..'),
    shell: true,
    stdio: 'ignore',
    windowsHide: true,
    // 훅의 제한 시간(120초)을 넘기면 커밋이 그냥 통과되므로, 그 전에 멈추고 실패로 본다.
    timeout: 100000,
  });

  if (result.status !== 0) {
    console.error('테스트가 실패해 커밋을 막았습니다.');
    process.exitCode = 2; // 2는 클로드가 하려던 명령을 막는다.
  }
}
