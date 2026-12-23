// 고르기: 강좌 목록에서 날짜나 이름이 맞는 강좌만 골라 돌려줍니다. 화면은 건드리지 않습니다.

// 고른 날짜의 강좌만 돌려줍니다. 날짜가 비어 있으면 전체를 돌려줍니다.
function filterByDate(courses, date) {
  return date ? courses.filter((course) => course.date === date) : courses;
}

// 한글 한 글자를 이루는 첫소리, 가운뎃소리, 끝소리입니다. 유니코드에 놓인 순서 그대로입니다.
// "ㅘ"나 "ㄳ"처럼 자판을 두 번 눌러 만드는 소리는 누르는 대로 나누어 적습니다.
const firstSounds = "ㄱ ㄲ ㄴ ㄷ ㄸ ㄹ ㅁ ㅂ ㅃ ㅅ ㅆ ㅇ ㅈ ㅉ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" ");
const middleSounds = "ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ".split(" ");
const lastSounds = " ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ".split(" ");

// 완성된 한글을 자판을 누르는 순서대로 풉니다. "깇" → "ㄱㅣㅊ". 다른 글자는 그대로 둡니다.
function spreadHangul(text) {
  return text.replace(/[가-힣]/g, (letter) => {
    const order = letter.charCodeAt(0) - "가".charCodeAt(0);
    return firstSounds[Math.floor(order / 588)] + middleSounds[Math.floor(order / 28) % 21] + lastSounds[order % 28];
  });
}

// 이름에 찾는 말이 들어 있는지 봅니다. 마지막 글자는 아직 치는 중일 수 있어 풀어서 견줍니다.
// "기초"를 치다 보면 잠깐 "깇"이 되는데, 이때도 "기초"를 찾아야 화면이 깜빡이지 않습니다.
function includesTyping(name, target) {
  const head = target.slice(0, -1);
  const last = spreadHangul(target.slice(-1));
  for (let i = name.indexOf(head); i !== -1 && i < name.length; i = name.indexOf(head, i + 1)) {
    if (spreadHangul(name.slice(i + head.length)).startsWith(last)) return true;
  }
  return false;
}

// 영어는 소문자로, 자음과 모음이 풀려 저장된 한글은 완성된 글자로 맞춥니다.
function tidyText(text) {
  return text.normalize("NFC").toLowerCase();
}

// 이름에 찾는 말이 들어 있는 강좌만 돌려줍니다. 찾는 말이 비어 있으면 전체를 돌려줍니다.
// 앞뒤 빈칸과 영어 대문자, 소문자의 차이는 따지지 않습니다.
function filterByName(courses, word) {
  const target = tidyText(word.trim());
  return target ? courses.filter((course) => includesTyping(tidyText(course.name), target)) : courses;
}

// 테스트에서 불러올 때만 씁니다. 브라우저에는 module이 없어서 그냥 지나갑니다.
if (typeof module !== "undefined") {
  module.exports = { filterByDate, filterByName };
}
