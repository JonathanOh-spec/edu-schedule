# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 목적

가상의 교육일정을 날짜와 강좌 이름으로 골라 보는 웹페이지입니다.

## 규칙

- 설명과 주석은 쉬운 한국어로 쓴다.
- 강좌 자료는 `courses.js`에만 둔다.
- 가상의 강좌만 쓰고 개인정보는 넣지 않는다.
- 웹페이지에는 외부 라이브러리를 쓰지 않는다. 테스트에는 jsdom만 쓸 수 있다.
- 파일을 지우기 전에 반드시 먼저 묻는다.
- 코드를 고친 뒤에는 `npm test`를 실행하고, 실패하면 끝났다고 말하지 않는다.

## 구조와 실행

- `index.html`: 제목, 날짜와 강좌 이름 입력칸, 강좌 표의 자리를 만들고 나머지 파일을 불러온다.
- `courses.js`: 강좌의 날짜, 이름, 장소를 적어 둔다.
- `filter.js`: 날짜나 이름이 맞는 강좌만 골라 돌려준다. 화면은 건드리지 않는다.
- `view.js`: 받은 강좌를 표, 요약, 안내 문구로 보여준다. 어떤 강좌를 보여줄지는 정하지 않는다.
- `app.js`: 날짜, 강좌 이름, 버튼 입력을 받아 `filter.js`와 `view.js`를 이어 준다.
- `style.css`: 색상, 글자 크기, 표의 선과 간격을 정한다.
- `tests/filter.test.js`: `filterByDate`와 `filterByName`이 강좌를 맞게 고르는지 확인한다.
- `tests/view.test.js`: `formatDate`의 날짜 모양과 `showCourses`가 채우는 표, 요약, 안내 문구가 맞는지 확인한다.
- `tests/page.test.js`: jsdom으로 `index.html`을 열어 화면이 맞게 바뀌는지 확인한다. 첫 화면과 날짜 적는 법은 `courses.js`로 확인하고 나머지는 시험용 강좌를 쓰므로, 강좌가 바뀌어도 고치지 않는다.
- `package.json`: `npm test`로 테스트를 실행하게 한다.

`index.html`을 브라우저에서 바로 열어 확인한다. 빌드와 린트 설정은 없다.
테스트는 `npm test`로 실행한다. 처음 한 번은 `npm install`로 jsdom을 설치한다.
`courses.js`, `filter.js`, `view.js`, `app.js` 순서로 일반 `<script>`로 불러온다. ES 모듈은 파일을 바로 열면 막힌다.
