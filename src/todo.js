/* =========================================================
   할 일 목록 (ToDo List) - Core Logic Module
   Testable module extracted from script.js
   ========================================================= */

/**
 * Creates a new TodoApp instance.
 * @param {object} deps - Dependencies (DOM elements, storage)
 * @param {HTMLElement} deps.todoInput - Input element
 * @param {HTMLElement} deps.addBtn - Add button
 * @param {HTMLElement} deps.todoList - List container
 * @param {HTMLElement} deps.counter - Counter element
 * @param {Storage} deps.storage - localStorage-compatible object
 * @param {function} deps.alertFn - alert function
 */
function createTodoApp(deps) {
  const { todoInput, addBtn, todoList, counter, storage, alertFn } = deps;

  let todos = [];
  let editingId = null;

  // ===== localStorage에서 불러오기 (JSON.parse) =====
  function loadTodos() {
    const saved = storage.getItem("todos");
    if (saved) {
      todos = JSON.parse(saved);
    }
  }

  // ===== localStorage에 저장하기 (JSON.stringify) =====
  function saveTodos() {
    storage.setItem("todos", JSON.stringify(todos));
  }

  // ===== 화면에 그리기 (DOM 렌더링 / innerHTML) =====
  function render() {
    if (todos.length === 0) {
      todoList.innerHTML = `<li class="empty">아직 할 일이 없어요 🌱</li>`;
      counter.textContent = "할 일 0개";
      return;
    }

    let html = "";
    todos.forEach(function (todo) {
      if (todo.id === editingId) {
        html += `
        <li class="todo-item" data-id="${todo.id}">
          <input type="text" class="todo-item__edit" id="edit-${todo.id}" value="${todo.text}" />
          <div class="todo-item__btns">
            <button class="icon-btn btn-done" onclick="saveEdit(${todo.id})">💾</button>
            <button class="icon-btn btn-delete" onclick="cancelEdit()">✖️</button>
          </div>
        </li>
      `;
      } else {
        html += `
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
    });

    todoList.innerHTML = html;

    if (editingId !== null) {
      const editField = todoList.querySelector(`#edit-${editingId}`);
      if (editField) {
        editField.focus();
        editField.onkeydown = function (e) {
          if (e.key === "Enter") saveEdit(editingId);
        };
      }
    }

    const remaining = todos.filter((t) => !t.completed).length;
    counter.textContent = `할 일 ${remaining}개`;
  }

  // ===== 할 일 추가하기 =====
  function addTodo() {
    const text = todoInput.value.trim();
    if (text === "") {
      alertFn("할 일을 입력해 주세요!");
      return;
    }
    todos.push({ id: Date.now(), text: text, completed: false });
    saveTodos();
    render();
    todoInput.value = "";
    todoInput.focus();
  }

  // ===== 완료 상태 바꾸기 =====
  function toggleDone(id) {
    todos = todos.map(function (todo) {
      if (todo.id === id) todo.completed = !todo.completed;
      return todo;
    });
    saveTodos();
    render();
  }

  // ===== 수정 시작하기 =====
  function startEdit(id) {
    editingId = id;
    render();
  }

  // ===== 수정 내용 저장하기 =====
  function saveEdit(id) {
    const editField = todoList.querySelector(`#edit-${id}`);
    const newText = editField.value.trim();
    if (newText === "") {
      alertFn("내용을 입력해 주세요!");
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

  // ===== 수정 취소하기 =====
  function cancelEdit() {
    editingId = null;
    render();
  }

  // ===== 할 일 삭제하기 =====
  function deleteTodo(id) {
    todos = todos.filter((todo) => todo.id !== id);
    saveTodos();
    render();
  }

  // ===== Getters for testing =====
  function getTodos() {
    return todos;
  }

  function getEditingId() {
    return editingId;
  }

  return {
    loadTodos,
    saveTodos,
    render,
    addTodo,
    toggleDone,
    startEdit,
    saveEdit,
    cancelEdit,
    deleteTodo,
    getTodos,
    getEditingId,
  };
}

module.exports = { createTodoApp };
