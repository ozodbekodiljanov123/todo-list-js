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

// ===== HTML 이스케이프 (XSS 방지) =====
function escapeHtml(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ===== 3. localStorage 에서 불러오기 (JSON.parse) =====
function loadTodos() {
  const saved = localStorage.getItem("todos");
  if (saved) {
    todos = JSON.parse(saved); // 문자열 -> 배열로 변환
  }
}

// ===== 4. localStorage 에 저장하기 (JSON.stringify) =====
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos)); // 배열 -> 문자열로 저장
}

// ===== 5. 화면에 그리기 (DOM 렌더링 / innerHTML) =====
function render() {
  if (todos.length === 0) {
    todoList.innerHTML = `<li class="empty">아직 할 일이 없어요 🌱</li>`;
    counter.textContent = "할 일 0개";
    return;
  }

  let html = "";
  todos.forEach(function (todo) {
    if (todo.id === editingId) {
      // (1) 수정 중일 때 -> 입력창 + 저장 버튼
      html += `
        <li class="todo-item" data-id="${todo.id}">
          <input type="text" class="todo-item__edit" id="edit-${todo.id}" value="${escapeHtml(todo.text)}" />
          <div class="todo-item__btns">
            <button class="icon-btn btn-done" onclick="saveEdit(${todo.id})">💾</button>
            <button class="icon-btn btn-delete" onclick="cancelEdit()">✖️</button>
          </div>
        </li>
      `;
    } else {
      // (2) 평소 상태 -> 텍스트 + 완료/수정/삭제 버튼
      html += `
        <li class="todo-item ${todo.completed ? "completed" : ""}" data-id="${todo.id}">
          <span class="todo-item__text">${escapeHtml(todo.text)}</span>
          <div class="todo-item__btns">
            <button class="icon-btn btn-done"   onclick="toggleDone(${todo.id})">✓</button>
            <button class="icon-btn btn-edit"   onclick="startEdit(${todo.id})">✏️</button>
            <button class="icon-btn btn-delete" onclick="deleteTodo(${todo.id})">🗑️</button>
          </div>
        </li>
      `;
    }
  });

  todoList.innerHTML = html; // 화면에 출력

  // 수정 모드면 입력창에 자동으로 커서
  if (editingId !== null) {
    const editField = document.querySelector(`#edit-${editingId}`);
    if (editField) {
      editField.focus();
      // Enter 키로도 저장 가능
      editField.onkeydown = function (e) {
        if (e.key === "Enter") saveEdit(editingId);
      };
    }
  }

  const remaining = todos.filter((t) => !t.completed).length;
  counter.textContent = `할 일 ${remaining}개`;
}

// ===== 6. 할 일 추가하기 =====
function addTodo() {
  const text = todoInput.value.trim(); // 입력창의 .value 가져오기
  if (text === "") {
    alert("할 일을 입력해 주세요!");
    return;
  }
  todos.push({ id: Date.now(), text: text, completed: false });
  saveTodos();
  render();
  todoInput.value = "";
  todoInput.focus();
}

// ===== 7. 완료 상태 바꾸기 (classList 효과) =====
function toggleDone(id) {
  todos = todos.map(function (todo) {
    if (todo.id === id) todo.completed = !todo.completed;
    return todo;
  });
  saveTodos();
  render();
}

// ===== 8. 수정 시작하기 (입력창으로 변신) =====
function startEdit(id) {
  editingId = id;
  render();
}

// ===== 9. 수정 내용 저장하기 =====
function saveEdit(id) {
  const editField = document.querySelector(`#edit-${id}`);
  const newText = editField.value.trim();
  if (newText === "") {
    alert("내용을 입력해 주세요!");
    return;
  }
  todos = todos.map(function (todo) {
    if (todo.id === id) todo.text = newText;
    return todo;
  });
  editingId = null;
  saveTodos();
  render();
}

// ===== 10. 수정 취소하기 =====
function cancelEdit() {
  editingId = null;
  render();
}

// ===== 11. 할 일 삭제하기 =====
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id); // 해당 id 빼고 다시 만들기
  saveTodos();
  render();
}

// ===== 12. 이벤트 연결 (onclick / onkeydown) =====
addBtn.onclick = addTodo;                 // 추가 버튼 클릭
todoInput.onkeydown = function (event) {  // 입력창에서 Enter 키
  if (event.key === "Enter") addTodo();
};

// ===== 13. 페이지가 열리면 실행 =====
loadTodos();
render();
