// 통합 시험: 실제 index.html을 열어 courses.js, filter.js, view.js, app.js가 함께 잘 움직이는지 확인합니다.
// 첫 화면과 날짜 적는 법은 courses.js의 실제 강좌로 확인하고, 나머지는 아래 시험용 강좌로 확인합니다.
// 그래서 courses.js의 강좌를 더하거나 빼거나 고쳐도 이 파일은 고치지 않아도 됩니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { JSDOM, VirtualConsole } = require("jsdom");

const pagePath = path.join(__dirname, "..", "index.html");

// 시험용 강좌입니다. 아래 시험의 숫자와 이름은 이 목록을 따릅니다.
const sampleCourses = [
  { date: "2027-01-11", name: "스마트폰 기초", place: "1강의실" },
  { date: "2027-01-13", name: "문서 작성 입문", place: "2강의실" },
  { date: "2027-01-13", name: "생성형 AI 첫걸음", place: "컴퓨터실" },
  { date: "2027-01-18", name: "발표 자료 만들기", place: "2강의실" },
  { date: "2027-01-20", name: "개인정보 지키기", place: "온라인" },
];

// 페이지를 새로 열고, 스크립트를 모두 불러올 때까지 기다립니다.
async function openPage(t) {
  // 파일을 못 불러오거나 스크립트에서 오류가 나면 여기에 모입니다.
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (error) => errors.push(error));

  const dom = await JSDOM.fromFile(pagePath, {
    runScripts: "dangerously", // 우리가 만든 페이지라서 스크립트를 실행해도 됩니다.
    resources: "usable", // <script src="...">로 적은 파일을 실제로 불러옵니다.
    virtualConsole,
  });
  t.after(() => dom.window.close());

  if (dom.window.document.readyState !== "complete") {
    await new Promise((resolve) => dom.window.addEventListener("load", resolve, { once: true }));
  }
  assert.deepEqual(errors, [], "페이지를 여는 동안 오류가 없어야 합니다.");
  return dom.window;
}

// 페이지를 열고 강좌 목록을 시험용으로 바꾼 뒤, 바뀐 목록으로 화면을 다시 그립니다.
async function openSamplePage(t) {
  const window = await openPage(t);
  window.eval(`courses.splice(0, courses.length, ...${JSON.stringify(sampleCourses)}); update();`);
  return window;
}

// courses.js에 적힌 실제 강좌를 읽습니다.
function readCourses(window) {
  return JSON.parse(window.eval("JSON.stringify(courses)"));
}

// "2027-01-11"처럼 적었고 달력에 있는 날짜인지 봅니다.
// 없는 날짜는 다른 날로 밀리거나 읽히지 않으므로, 다시 글로 바꾸면 처음과 달라집니다.
function isRightDate(date) {
  const day = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === date;
}

// 사람이 날짜를 고른 것처럼 값을 넣고 change 신호를 보냅니다.
function pickDate(window, date) {
  const datePicker = window.document.getElementById("date-picker");
  datePicker.value = date;
  datePicker.dispatchEvent(new window.Event("change", { bubbles: true }));
}

// 사람이 강좌 이름 칸에 글자를 넣은 것처럼 값을 넣고 input 신호를 보냅니다.
function typeWord(window, word) {
  const wordInput = window.document.getElementById("word");
  wordInput.value = word;
  wordInput.dispatchEvent(new window.Event("input", { bubbles: true }));
}

// 표에 보이는 강좌 이름을 차례로 읽습니다.
function readNames(window) {
  const rows = window.document.querySelectorAll("#course-list tr");
  return [...rows].map((row) => row.cells[1].textContent);
}

// 표에 보이는 강좌 수를 셉니다. 표가 숨겨져 있으면 0개입니다.
function countVisibleCourses(window) {
  const table = window.document.getElementById("course-table");
  return table.hidden ? 0 : table.querySelectorAll("#course-list tr").length;
}

function readEmptyMessage(window) {
  return window.document.getElementById("empty-message").textContent;
}

test("페이지를 처음 열면 courses.js의 강좌가 모두 보인다", async (t) => {
  const window = await openPage(t);
  const courses = readCourses(window);

  assert.equal(countVisibleCourses(window), courses.length);
  assert.deepEqual(readNames(window), courses.map((course) => course.name));
});

test("courses.js의 날짜가 모두 2027-01-11 같은 모양이고 달력에 있는 날이다", async (t) => {
  const window = await openPage(t);

  const wrong = readCourses(window).filter((course) => !isRightDate(course.date));

  const list = wrong.map((course) => `${course.name}: ${course.date}`).join(", ");
  assert.equal(wrong.length, 0, `courses.js에서 날짜를 고쳐 주세요. ${list}`);
});

test("날짜를 2027-01-13으로 바꾸면 강좌 2개가 보인다", async (t) => {
  const window = await openSamplePage(t);

  pickDate(window, "2027-01-13");

  assert.equal(countVisibleCourses(window), 2);
  assert.equal(readEmptyMessage(window), "");
});

test("날짜를 2027-01-15로 바꾸면 강좌가 0개이고 없다는 안내가 나온다", async (t) => {
  const window = await openSamplePage(t);

  pickDate(window, "2027-01-15");

  assert.equal(window.document.querySelectorAll("#course-list tr").length, 0);
  assert.equal(readEmptyMessage(window), "조건에 맞는 강좌가 없습니다. 날짜나 이름을 바꾸어 보세요.");
});

test("'전체 보기'를 누르면 다시 강좌 5개가 보인다", async (t) => {
  const window = await openSamplePage(t);
  // 먼저 강좌를 줄여 놓아야 버튼이 정말 되돌리는지 알 수 있습니다.
  pickDate(window, "2027-01-15");
  assert.equal(countVisibleCourses(window), 0);

  window.document.getElementById("show-all").click();

  assert.equal(countVisibleCourses(window), 5);
  assert.equal(readEmptyMessage(window), "");
});

test("강좌 이름을 넣고 지울 때마다 표가 바로 바뀐다", async (t) => {
  const window = await openSamplePage(t);

  typeWord(window, "기");
  assert.deepEqual(readNames(window), ["스마트폰 기초", "발표 자료 만들기", "개인정보 지키기"]);

  typeWord(window, "기초");
  assert.deepEqual(readNames(window), ["스마트폰 기초"]);

  typeWord(window, "");
  assert.equal(countVisibleCourses(window), 5);
});

test("'기초'를 치는 동안 강좌가 사라지거나 없다는 안내가 나오지 않는다", async (t) => {
  const window = await openSamplePage(t);

  for (const step of ["ㄱ", "기", "깇", "기초"]) {
    typeWord(window, step);
    assert.ok(readNames(window).includes("스마트폰 기초"), step);
    assert.equal(readEmptyMessage(window), "", step);
  }
});

test("날짜와 이름을 함께 넣으면 순서와 상관없이 둘 다 맞는 강좌만 보인다", async (t) => {
  const window = await openSamplePage(t);

  pickDate(window, "2027-01-13");
  typeWord(window, "ai");
  assert.deepEqual(readNames(window), ["생성형 AI 첫걸음"]);

  // 이름은 그대로 두고 날짜만 바꿔도 이름 조건이 남아 있어야 합니다.
  pickDate(window, "2027-01-11");
  assert.equal(countVisibleCourses(window), 0);
  assert.equal(readEmptyMessage(window), "조건에 맞는 강좌가 없습니다. 날짜나 이름을 바꾸어 보세요.");

  pickDate(window, "");
  assert.deepEqual(readNames(window), ["생성형 AI 첫걸음"]);
});

test("맞는 이름이 없으면 표를 숨기고 없다는 안내가 나온다", async (t) => {
  const window = await openSamplePage(t);

  typeWord(window, "요리");

  assert.equal(countVisibleCourses(window), 0);
  assert.equal(readEmptyMessage(window), "조건에 맞는 강좌가 없습니다. 날짜나 이름을 바꾸어 보세요.");
});

test("'전체 보기'를 누르면 두 입력칸이 비고 강좌 5개가 보인다", async (t) => {
  const window = await openSamplePage(t);
  pickDate(window, "2027-01-13");
  typeWord(window, "AI");
  assert.equal(countVisibleCourses(window), 1);

  window.document.getElementById("show-all").click();

  assert.equal(window.document.getElementById("date-picker").value, "");
  assert.equal(window.document.getElementById("word").value, "");
  assert.equal(countVisibleCourses(window), 5);
  assert.equal(readEmptyMessage(window), "");
});

test("맨 아래에 일정이 바뀔 수 있다는 안내가 있다", async (t) => {
  const window = await openPage(t);
  const footer = window.document.querySelector("main + footer");

  assert.ok(footer, "본문(main) 바로 뒤에 footer가 있어야 합니다.");
  assert.equal(footer.textContent.trim(), "일정은 바뀔 수 있으니 신청 전에 확인해 주세요.");

  // 안내 뒤에는 화면에 보이지 않는 script만 올 수 있습니다.
  const after = [...window.document.querySelectorAll("footer ~ *")].map((element) => element.tagName);
  assert.deepEqual(after.filter((name) => name !== "SCRIPT"), []);
});

test("휴대전화 화면 폭에 맞추는 설정이 있다", async (t) => {
  const window = await openPage(t);
  const viewport = window.document.querySelector('meta[name="viewport"]');

  assert.ok(viewport, "viewport 설정이 있어야 합니다.");
  assert.match(viewport.content, /width=device-width/);
});
