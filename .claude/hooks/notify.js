// 클로드가 작업을 마치면 슬랙으로 알린다.
// 주소는 비밀이므로 화면이나 오류 문구에 절대 드러내지 않는다.
const fs = require('node:fs');
const path = require('node:path');
const { parseEnv } = require('node:util');

// .env에서 슬랙 주소를 읽는다. 파일이나 주소가 없으면 빈 값을 돌려준다.
function readWebhookUrl() {
  try {
    const envPath = path.join(__dirname, '..', '..', '.env');
    // 메모장이 파일 맨 앞에 붙이기도 하는 보이지 않는 글자(BOM)를 뗀다.
    const text = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
    return (parseEnv(text).SLACK_WEBHOOK_URL || '').trim();
  } catch {
    return '';
  }
}

async function main() {
  const url = readWebhookUrl();
  if (!url) return;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '클로드가 작업을 마쳤습니다.' }),
      signal: AbortSignal.timeout(5000), // 5초 안에 답이 없으면 그만둔다.
    });
    if (!response.ok) throw new Error();
  } catch {
    // 원래 오류에는 주소가 들어 있을 수 있어서, 정해 둔 문구만 보여준다.
    console.error('슬랙 알림을 보내지 못했습니다.');
    process.exitCode = 1; // 1은 클로드의 작업을 막지 않는다.
  }
}

main();
