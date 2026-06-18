/* =========================================================
   할 일 목록 (ToDo List) - script.js
   핵심 기술: DOM 제어 / innerHTML 렌더링 / localStorage + JSON / classList
   ========================================================= */

// ===== 1. DOM 요소 가져오기 (document.querySelector) =====
const todoInput = document.querySelector("#todoInput"); // 입력창
const addBtn = document.querySelector("#addBtn");       // 추가 버튼
const todoList = document.querySelector("#todoList");   // 목록 출력 영역
const counter = document.querySelector("#counter");     // 개수 표시

// ===== 2. 데이터 저장소 =====
let todos = [];        // 각 할 일: { id, text, completed }
let editingId = null;  // 지금 수정 중인 할 일의 id (없으면 null)

// ===== 3. 공용 유틸리티 함수 =====

// localStorage 에서 불러오기 (JSON.parse)
function loadTodos() {
  const saved = localStorage.getItem("todos");
  if (saved) {
    todos = JSON.parse(saved); // 문자열 -> 배열로 변환
  }
}

// localStorage 에 저장하고 화면 다시 그리기
function commitAndRender() {
  localStorage.setItem("todos", JSON.stringify(todos));
  render();
}

// id로 할 일을 찾아 업데이트
function updateTodoById(id, updater) {
  todos = todos.map(function (todo) {
    if (todo.id === id) updater(todo);
    return todo;
  });
}

// 입력창에서 텍스트를 가져와 빈 값이면 경고
function getValidatedText(inputEl, errorMsg) {
  const text = inputEl.value.trim();
  if (text === "") {
    alert(errorMsg);
    return null;
  }
  return text;
}

// Enter 키 입력 시 콜백 실행
function onEnterKey(element, callback) {
  element.onkeydown = function (e) {
    if (e.key === "Enter") callback();
  };
}

// 할 일 항목 하나의 HTML을 생성
function buildTodoItemHtml(todo) {
  if (todo.id === editingId) {
    return `
      <li class="todo-item" data-id="${todo.id}">
        <input type="text" class="todo-item__edit" id="edit-${todo.id}" value="${todo.text}" />
        <div class="todo-item__btns">
          <button class="icon-btn btn-done" onclick="saveEdit(${todo.id})">💾</button>
          <button class="icon-btn btn-delete" onclick="cancelEdit()">✖️</button>
        </div>
      </li>
    `;
  }
  return `
    <li class="todo-item ${todo.completed ? "completed" : ""}" data-id="${todo.id}">
      <span class="todo-item__text">${todo.text}</span>
      <div class="todo-item__btns">
        <button class="icon-btn btn-done"   onclick="toggleDone(${todo.id})">✓</button>
        <button class="icon-btn btn-edit"   onclick="startEdit(${todo.id})">✏️</button>
        <button class="icon-btn btn-delete" onclick="deleteTodo(${todo.id})">🗑️</button>
      </div>
    </li>
  `;
}

// ===== 4. 화면에 그리기 (DOM 렌더링 / innerHTML) =====
function render() {
  if (todos.length === 0) {
    todoList.innerHTML = `<li class="empty">아직 할 일이 없어요 🌱</li>`;
    counter.textContent = "할 일 0개";
    return;
  }

  todoList.innerHTML = todos.map(buildTodoItemHtml).join("");

  // 수정 모드면 입력창에 자동으로 커서
  if (editingId !== null) {
    const editField = document.querySelector(`#edit-${editingId}`);
    if (editField) {
      editField.focus();
      onEnterKey(editField, function () { saveEdit(editingId); });
    }
  }

  const remaining = todos.filter((t) => !t.completed).length;
  counter.textContent = `할 일 ${remaining}개`;
}

// ===== 5. 할 일 추가하기 =====
function addTodo() {
  const text = getValidatedText(todoInput, "할 일을 입력해 주세요!");
  if (text === null) return;

  todos.push({ id: Date.now(), text: text, completed: false });
  commitAndRender();
  todoInput.value = "";
  todoInput.focus();
}

// ===== 6. 완료 상태 바꾸기 (classList 효과) =====
function toggleDone(id) {
  updateTodoById(id, function (todo) { todo.completed = !todo.completed; });
  commitAndRender();
}

// ===== 7. 수정 시작하기 (입력창으로 변신) =====
function startEdit(id) {
  editingId = id;
  render();
}

// ===== 8. 수정 내용 저장하기 =====
function saveEdit(id) {
  const editField = document.querySelector(`#edit-${id}`);
  const newText = getValidatedText(editField, "내용을 입력해 주세요!");
  if (newText === null) return;

  updateTodoById(id, function (todo) { todo.text = newText; });
  editingId = null;
  commitAndRender();
}

// ===== 9. 수정 취소하기 =====
function cancelEdit() {
  editingId = null;
  render();
}

// ===== 10. 할 일 삭제하기 =====
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  commitAndRender();
}

// ===== 11. 이벤트 연결 (onclick / onkeydown) =====
addBtn.onclick = addTodo;
onEnterKey(todoInput, addTodo);

// ===== 12. 페이지가 열리면 실행 =====
loadTodos();
render();
