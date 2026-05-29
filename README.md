# 📝 나의 할 일 목록 (ToDo List)

순수 자바스크립트(Vanilla JS)로 만든 인터랙티브 할 일 목록 웹앱입니다.
사용자가 입력한 할 일을 추가, 완료, 수정, 삭제할 수 있으며,
브라우저를 새로고침해도 데이터가 사라지지 않습니다.

## ✨ 구현한 주요 기능

- **할 일 추가**: 입력창에 할 일을 적고 `추가` 버튼 또는 `Enter` 키로 등록
- **완료 표시**: ✓ 버튼을 눌러 완료/미완료 상태를 전환 (취소선 표시)
- **수정**: ✏️ 버튼으로 할 일 내용을 수정
- **삭제**: 🗑️ 버튼으로 할 일을 삭제
- **영구 저장**: 새로고침해도 데이터가 유지됨 (localStorage)
- **남은 할 일 개수** 자동 표시

## 🛠️ 적용된 자바스크립트 핵심 기술

| 기술 | 사용한 부분 |
|------|------------|
| **DOM Manipulation** | `document.querySelector()` 로 요소 선택, `.value` 값 가져오기 |
| **DOM 렌더링** | `.innerHTML` 로 화면에 목록 출력 |
| **이벤트 처리** | `onclick`, `onkeydown` (Enter 키) 이벤트 |
| **LocalStorage** | 데이터 영구 저장 및 불러오기 |
| **JSON Object** | `JSON.stringify()`, `JSON.parse()` 로 데이터 변환 |
| **classList 제어** | 완료 상태에 따라 CSS 클래스 적용 |

## 📁 파일 구성

```
todo-list-js/
├── index.html   # 화면 구조 (HTML)
├── style.css    # 디자인 (CSS)
└── script.js    # 기능 구현 (JavaScript)
```

## 🚀 실행 방법

`index.html` 파일을 브라우저에서 열면 바로 사용할 수 있습니다.
