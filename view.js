// 보여주기: 받은 강좌를 표, 요약, 안내 문구로 보여줍니다. 어떤 강좌를 보여줄지는 정하지 않습니다.

// "2027-01-13"을 "1월 13일 (수)"로 바꿉니다. 화면에 보여줄 때만 씁니다.
function formatDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  // 연, 월, 일을 따로 넣어야 시간대 때문에 요일이 밀리지 않습니다. 월은 0부터 셉니다.
  const weekday = "일월화수목금토"[new Date(year, month - 1, day).getDay()];
  return `${month}월 ${day}일 (${weekday})`;
}

// 표 위에 보여줄 글을 만듭니다. 표에는 없는 연도를 여기서 알려줍니다.
function makeSummary(courses, picked, word) {
  // 찾는 말이 있으면 "전체" 대신 그 말을 적습니다.
  const target = word.trim() ? `‘${word.trim()}’ ` : "";
  if (picked) {
    return `${picked.slice(0, 4)}년 ${formatDate(picked)} ${target}강좌 ${courses.length}개`;
  }
  const years = [...new Set(courses.map((course) => course.date.slice(0, 4)))].sort();
  return `${years.map((year) => `${year}년`).join(", ")} ${target || "전체 "}강좌 ${courses.length}개`.trim();
}

// 받은 강좌들을 표에 채웁니다. 강좌가 없으면 표 대신 안내 문구를 보여줍니다.
function showCourses(courses, picked = "", word = "") {
  // 화면 자리를 함수 안에서 찾아야 화면이 없는 테스트에서도 이 파일을 불러올 수 있습니다.
  const summary = document.getElementById("summary");
  const courseTable = document.getElementById("course-table");
  const courseList = document.getElementById("course-list");
  const emptyMessage = document.getElementById("empty-message");

  summary.textContent = makeSummary(courses, picked, word);
  courseList.replaceChildren();

  for (const course of courses) {
    const row = courseList.insertRow();
    for (const text of [formatDate(course.date), course.name, course.place]) {
      row.insertCell().textContent = text;
    }
  }

  const isEmpty = courses.length === 0;
  courseTable.hidden = isEmpty;
  emptyMessage.textContent = isEmpty ? "조건에 맞는 강좌가 없습니다. 날짜나 이름을 바꾸어 보세요." : "";
}

// 테스트에서 불러올 때만 씁니다. 브라우저에는 module이 없어서 그냥 지나갑니다.
if (typeof module !== "undefined") {
  module.exports = { formatDate, showCourses };
}
