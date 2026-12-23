// 시험: view.js가 날짜 모양을 맞게 바꾸고, 받은 강좌를 표, 요약, 안내 문구로 보여주는지 확인합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const { formatDate, showCourses } = require("../view.js");

const pagePath = path.join(__dirname, "..", "index.html");

// 시험에만 쓰는 가상의 강좌입니다. courses.js가 바뀌어도 시험 결과는 그대로입니다.
const first = { date: "2027-02-01", name: "시험용 강좌 가", place: "1강의실" };
const second = { date: "2027-02-03", name: "시험용 강좌 나", place: "온라인" };
const nextYear = { date: "2028-01-05", name: "시험용 강좌 다", place: "2강의실" };

// index.html의 뼈대만 엽니다. 스크립트는 실행하지 않아서 표가 빈 채로 시작합니다.
async function openEmptyPage(t) {
  const dom = await JSDOM.fromFile(pagePath);
  // showCourses는 브라우저의 document를 쓰므로, 시험하는 동안만 빌려줍니다.
  global.document = dom.window.document;
  t.after(() => {
    delete global.document;
    dom.window.close();
  });
  return dom.window.document;
}

// 표의 각 줄을 [날짜, 이름, 장소] 글로 읽습니다.
function readRows(document) {
  const rows = document.querySelectorAll("#course-list tr");
  return [...rows].map((row) => [...row.cells].map((cell) => cell.textContent));
}

function readText(document, id) {
  return document.getElementById(id).textContent;
}

test("날짜를 월, 일, 요일로 바꾸고 앞의 0은 뺀다", () => {
  assert.equal(formatDate("2027-01-13"), "1월 13일 (수)");
  assert.equal(formatDate("2027-02-01"), "2월 1일 (월)");
});

test("일요일, 연말, 윤년 2월 29일의 요일도 맞다", () => {
  assert.equal(formatDate("2027-01-10"), "1월 10일 (일)");
  assert.equal(formatDate("2027-12-31"), "12월 31일 (금)");
  assert.equal(formatDate("2028-02-29"), "2월 29일 (화)");
});

test("받은 강좌의 날짜, 이름, 장소를 받은 순서대로 표에 채운다", async (t) => {
  const document = await openEmptyPage(t);

  showCourses([first, second]);

  assert.deepEqual(readRows(document), [
    ["2월 1일 (월)", "시험용 강좌 가", "1강의실"],
    ["2월 3일 (수)", "시험용 강좌 나", "온라인"],
  ]);
  assert.equal(document.getElementById("course-table").hidden, false);
  assert.equal(readText(document, "empty-message"), "");
});

test("날짜를 고르지 않으면 요약에 연도와 전체 강좌 수를 적는다", async (t) => {
  const document = await openEmptyPage(t);

  showCourses([first, second]);

  assert.equal(readText(document, "summary"), "2027년 전체 강좌 2개");
});

test("강좌가 여러 해에 걸쳐 있으면 요약에 연도를 빠른 순서로 적는다", async (t) => {
  const document = await openEmptyPage(t);

  showCourses([nextYear, first, second]);

  assert.equal(readText(document, "summary"), "2027년, 2028년 전체 강좌 3개");
});

test("날짜를 고르면 요약에 그 날짜와 강좌 수를 적는다", async (t) => {
  const document = await openEmptyPage(t);

  showCourses([first], "2027-02-01");

  assert.equal(readText(document, "summary"), "2027년 2월 1일 (월) 강좌 1개");
});

test("찾는 말이 있으면 요약에 '전체' 대신 찾는 말을 적는다", async (t) => {
  const document = await openEmptyPage(t);

  showCourses([first], "", " 시험용 ");
  assert.equal(readText(document, "summary"), "2027년 ‘시험용’ 강좌 1개");

  showCourses([first], "2027-02-01", "시험용");
  assert.equal(readText(document, "summary"), "2027년 2월 1일 (월) ‘시험용’ 강좌 1개");

  showCourses([], "", "요리");
  assert.equal(readText(document, "summary"), "‘요리’ 강좌 0개");
});

test("강좌가 없으면 표를 숨기고 안내 문구를 보여준다", async (t) => {
  const document = await openEmptyPage(t);

  showCourses([], "2027-02-02");

  assert.deepEqual(readRows(document), []);
  assert.equal(document.getElementById("course-table").hidden, true);
  assert.equal(readText(document, "summary"), "2027년 2월 2일 (화) 강좌 0개");
  assert.equal(readText(document, "empty-message"), "조건에 맞는 강좌가 없습니다. 날짜나 이름을 바꾸어 보세요.");
});

test("다시 보여주면 앞의 강좌와 안내 문구가 남지 않는다", async (t) => {
  const document = await openEmptyPage(t);

  showCourses([first]);
  showCourses([], "2027-02-02");
  showCourses([second]);

  assert.deepEqual(readRows(document), [["2월 3일 (수)", "시험용 강좌 나", "온라인"]]);
  assert.equal(document.getElementById("course-table").hidden, false);
  assert.equal(readText(document, "empty-message"), "");
});
