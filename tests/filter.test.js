// 시험: filterByDate와 filterByName이 조건에 맞는 강좌만 골라 주는지 확인합니다. "npm test"로 실행합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const { filterByDate, filterByName } = require("../filter.js");

// 시험에만 쓰는 가상의 강좌입니다. courses.js가 바뀌어도 시험 결과는 그대로입니다.
const single = { date: "2027-02-01", name: "시험용 강좌 가", place: "1강의실" };
const pairFirst = { date: "2027-02-03", name: "시험용 강좌 나", place: "2강의실" };
const pairSecond = { date: "2027-02-03", name: "시험용 강좌 다", place: "온라인" };
const sampleCourses = [single, pairFirst, pairSecond];

test("강좌가 하나인 날을 고르면 그 강좌 하나만 돌려준다", () => {
  assert.deepEqual(filterByDate(sampleCourses, "2027-02-01"), [single]);
});

test("강좌가 둘인 날을 고르면 두 강좌를 모두 돌려준다", () => {
  assert.deepEqual(filterByDate(sampleCourses, "2027-02-03"), [pairFirst, pairSecond]);
});

test("강좌가 없는 날을 고르면 빈 목록을 돌려준다", () => {
  assert.deepEqual(filterByDate(sampleCourses, "2027-02-02"), []);
});

test("날짜를 고르지 않으면 전체 강좌를 돌려준다", () => {
  // 날짜 칸이 비어 있으면 브라우저는 빈 글자("")를 줍니다.
  assert.deepEqual(filterByDate(sampleCourses, ""), [single, pairFirst, pairSecond]);
});

test("2027-02-30처럼 없는 날짜를 넣으면 빈 목록을 돌려준다", () => {
  assert.deepEqual(filterByDate(sampleCourses, "2027-02-30"), []);
});

// 이름 찾기 시험에만 쓰는 가상의 강좌입니다.
const aiCourse = { date: "2027-02-01", name: "시험용 AI 입문", place: "1강의실" };
const paintCourse = { date: "2027-02-03", name: "시험용 그림 입문", place: "온라인" };
const namedCourses = [aiCourse, paintCourse];

test("이름의 일부만 넣어도 그 말이 든 강좌를 모두 돌려준다", () => {
  assert.deepEqual(filterByName(namedCourses, "그림"), [paintCourse]);
  assert.deepEqual(filterByName(namedCourses, "입문"), [aiCourse, paintCourse]);
});

test("영어 대문자와 소문자를 가리지 않고 찾는다", () => {
  assert.deepEqual(filterByName(namedCourses, "ai"), [aiCourse]);
});

test("찾는 말 앞뒤의 빈칸은 무시한다", () => {
  assert.deepEqual(filterByName(namedCourses, " 그림 "), [paintCourse]);
});

test("찾는 말이 비었거나 빈칸뿐이면 전체 강좌를 돌려준다", () => {
  assert.deepEqual(filterByName(namedCourses, ""), [aiCourse, paintCourse]);
  assert.deepEqual(filterByName(namedCourses, "  "), [aiCourse, paintCourse]);
});

test("이름에 없는 말을 넣으면 빈 목록을 돌려준다", () => {
  assert.deepEqual(filterByName(namedCourses, "요리"), []);
});

test("장소에만 있는 말로는 찾지 않는다", () => {
  assert.deepEqual(filterByName(namedCourses, "온라인"), []);
});

test("한글을 치는 도중의 글자로도 강좌를 계속 찾는다", () => {
  // 두벌식 자판으로 칠 때 입력칸에 차례로 나타나는 글자입니다.
  const typing = {
    "기초": ["ㄱ", "기", "깇", "기초"],
    "일기": ["ㅇ", "이", "일", "읽", "일기"],
    "과학": ["ㄱ", "고", "과", "괗", "과하", "과학"],
    "읽기": ["ㅇ", "이", "일", "읽", "읽ㄱ", "읽기"],
  };
  for (const [name, steps] of Object.entries(typing)) {
    const course = { date: "2027-02-01", name: `시험용 ${name}`, place: "1강의실" };
    for (const step of steps) {
      assert.deepEqual(filterByName([course], step), [course], `${name}: ${step}`);
    }
  }
});

test("마지막 글자가 아니면 글자가 똑같아야 찾는다", () => {
  assert.deepEqual(filterByName(namedCourses, "그리"), [paintCourse]);
  assert.deepEqual(filterByName(namedCourses, "그리 입문"), []);
});

test("자음과 모음이 풀려 저장된 한글도 똑같이 찾는다", () => {
  const spread = { ...paintCourse, name: paintCourse.name.normalize("NFD") };

  assert.deepEqual(filterByName(namedCourses, "그림".normalize("NFD")), [paintCourse]);
  assert.deepEqual(filterByName([spread], "그림"), [spread]);
});
