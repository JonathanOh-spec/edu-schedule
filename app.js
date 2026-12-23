// 동작: 날짜, 강좌 이름, 버튼 입력을 받아, 고르는 filter.js와 보여주는 view.js를 이어 줍니다.
const datePicker = document.getElementById("date-picker");
const wordInput = document.getElementById("word");
const showAllButton = document.getElementById("show-all");

// 두 입력칸을 함께 읽어, 날짜와 이름이 둘 다 맞는 강좌만 보여줍니다. 빈 칸은 따지지 않습니다.
function update() {
  const picked = datePicker.value;
  const word = wordInput.value;
  showCourses(filterByName(filterByDate(courses, picked), word), picked, word);
}

// 두 입력칸을 비우고 모든 강좌를 보여줍니다.
function showAll() {
  datePicker.value = "";
  wordInput.value = "";
  update();
}

datePicker.addEventListener("change", update);

// input 신호는 글자를 넣거나 지울 때마다 옵니다.
wordInput.addEventListener("input", update);

showAllButton.addEventListener("click", showAll);

// 페이지를 처음 열면 모든 강좌를 보여줍니다.
showAll();
