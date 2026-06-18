const { createTodoApp } = require("../src/todo");

/**
 * Helper: creates a minimal DOM and returns dependencies for createTodoApp.
 */
function setup(storageData = null) {
  document.body.innerHTML = `
    <input type="text" id="todoInput" />
    <button id="addBtn">추가</button>
    <p id="counter"></p>
    <ul id="todoList"></ul>
  `;

  const storage = (() => {
    let store = {};
    if (storageData) {
      store = { ...storageData };
    }
    return {
      getItem: jest.fn((key) => store[key] || null),
      setItem: jest.fn((key, value) => {
        store[key] = value;
      }),
      removeItem: jest.fn((key) => {
        delete store[key];
      }),
      clear: jest.fn(() => {
        store = {};
      }),
      _store: store,
    };
  })();

  const alertFn = jest.fn();

  const deps = {
    todoInput: document.querySelector("#todoInput"),
    addBtn: document.querySelector("#addBtn"),
    todoList: document.querySelector("#todoList"),
    counter: document.querySelector("#counter"),
    storage,
    alertFn,
  };

  const app = createTodoApp(deps);
  return { app, deps, storage, alertFn };
}

describe("TodoApp", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    document.body.innerHTML = "";
  });

  // ===== loadTodos =====
  describe("loadTodos", () => {
    it("should load todos from storage when data exists", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Test todo", completed: false },
      ]);
      const { app, storage } = setup({ todos: existing });

      app.loadTodos();

      expect(storage.getItem).toHaveBeenCalledWith("todos");
      expect(app.getTodos()).toEqual([
        { id: 1, text: "Test todo", completed: false },
      ]);
    });

    it("should keep todos empty when storage has no data", () => {
      const { app, storage } = setup();

      app.loadTodos();

      expect(storage.getItem).toHaveBeenCalledWith("todos");
      expect(app.getTodos()).toEqual([]);
    });

    it("should handle multiple todos from storage", () => {
      const existing = JSON.stringify([
        { id: 1, text: "First", completed: false },
        { id: 2, text: "Second", completed: true },
        { id: 3, text: "Third", completed: false },
      ]);
      const { app } = setup({ todos: existing });

      app.loadTodos();

      expect(app.getTodos()).toHaveLength(3);
      expect(app.getTodos()[1].completed).toBe(true);
    });
  });

  // ===== saveTodos =====
  describe("saveTodos", () => {
    it("should save todos to storage as JSON string", () => {
      const { app, storage, deps } = setup();

      // Add a todo first
      deps.todoInput.value = "New task";
      jest.setSystemTime(new Date("2024-01-01T00:00:00.000Z"));
      app.addTodo();

      expect(storage.setItem).toHaveBeenCalledWith(
        "todos",
        expect.any(String)
      );
      const savedData = JSON.parse(storage.setItem.mock.calls[0][1]);
      expect(savedData[0].text).toBe("New task");
      expect(savedData[0].completed).toBe(false);
    });

    it("should save empty array when no todos exist", () => {
      const { app, storage } = setup();

      app.saveTodos();

      expect(storage.setItem).toHaveBeenCalledWith("todos", "[]");
    });
  });

  // ===== render =====
  describe("render", () => {
    it("should show empty message when no todos", () => {
      const { app, deps } = setup();

      app.render();

      expect(deps.todoList.innerHTML).toContain("아직 할 일이 없어요");
      expect(deps.counter.textContent).toBe("할 일 0개");
    });

    it("should render todos correctly", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task 1", completed: false },
        { id: 2, text: "Task 2", completed: true },
      ]);
      const { app, deps } = setup({ todos: existing });

      app.loadTodos();
      app.render();

      expect(deps.todoList.innerHTML).toContain("Task 1");
      expect(deps.todoList.innerHTML).toContain("Task 2");
      expect(deps.counter.textContent).toBe("할 일 1개");
    });

    it("should apply completed class to completed todos", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Done task", completed: true },
      ]);
      const { app, deps } = setup({ todos: existing });

      app.loadTodos();
      app.render();

      const completedItem = deps.todoList.querySelector(".completed");
      expect(completedItem).not.toBeNull();
      expect(completedItem.textContent).toContain("Done task");
    });

    it("should show edit input when in editing mode", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Edit me", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });

      app.loadTodos();
      app.startEdit(1);

      const editInput = deps.todoList.querySelector("#edit-1");
      expect(editInput).not.toBeNull();
      expect(editInput.value).toBe("Edit me");
    });

    it("should count only incomplete todos", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task 1", completed: false },
        { id: 2, text: "Task 2", completed: true },
        { id: 3, text: "Task 3", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });

      app.loadTodos();
      app.render();

      expect(deps.counter.textContent).toBe("할 일 2개");
    });
  });

  // ===== addTodo =====
  describe("addTodo", () => {
    it("should add a new todo with correct properties", () => {
      const { app, deps } = setup();
      deps.todoInput.value = "Buy groceries";
      jest.setSystemTime(new Date("2024-06-01T12:00:00.000Z"));

      app.addTodo();

      const todos = app.getTodos();
      expect(todos).toHaveLength(1);
      expect(todos[0].text).toBe("Buy groceries");
      expect(todos[0].completed).toBe(false);
      expect(todos[0].id).toBe(Date.now());
    });

    it("should clear input after adding", () => {
      const { app, deps } = setup();
      deps.todoInput.value = "New task";

      app.addTodo();

      expect(deps.todoInput.value).toBe("");
    });

    it("should not add empty todo and show alert", () => {
      const { app, deps, alertFn } = setup();
      deps.todoInput.value = "   ";

      app.addTodo();

      expect(app.getTodos()).toHaveLength(0);
      expect(alertFn).toHaveBeenCalledWith("할 일을 입력해 주세요!");
    });

    it("should not add whitespace-only todo", () => {
      const { app, deps, alertFn } = setup();
      deps.todoInput.value = "\t\n  ";

      app.addTodo();

      expect(app.getTodos()).toHaveLength(0);
      expect(alertFn).toHaveBeenCalled();
    });

    it("should trim whitespace from input", () => {
      const { app, deps } = setup();
      deps.todoInput.value = "  Clean house  ";

      app.addTodo();

      expect(app.getTodos()[0].text).toBe("Clean house");
    });

    it("should save to storage after adding", () => {
      const { app, deps, storage } = setup();
      deps.todoInput.value = "Saved task";

      app.addTodo();

      expect(storage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse(
        storage.setItem.mock.calls[storage.setItem.mock.calls.length - 1][1]
      );
      expect(savedData[0].text).toBe("Saved task");
    });

    it("should render after adding", () => {
      const { app, deps } = setup();
      deps.todoInput.value = "Render test";

      app.addTodo();

      expect(deps.todoList.innerHTML).toContain("Render test");
    });
  });

  // ===== toggleDone =====
  describe("toggleDone", () => {
    it("should mark an incomplete todo as completed", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task", completed: false },
      ]);
      const { app } = setup({ todos: existing });
      app.loadTodos();

      app.toggleDone(1);

      expect(app.getTodos()[0].completed).toBe(true);
    });

    it("should mark a completed todo as incomplete", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task", completed: true },
      ]);
      const { app } = setup({ todos: existing });
      app.loadTodos();

      app.toggleDone(1);

      expect(app.getTodos()[0].completed).toBe(false);
    });

    it("should not affect other todos", () => {
      const existing = JSON.stringify([
        { id: 1, text: "First", completed: false },
        { id: 2, text: "Second", completed: false },
      ]);
      const { app } = setup({ todos: existing });
      app.loadTodos();

      app.toggleDone(1);

      expect(app.getTodos()[0].completed).toBe(true);
      expect(app.getTodos()[1].completed).toBe(false);
    });

    it("should save to storage after toggling", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task", completed: false },
      ]);
      const { app, storage } = setup({ todos: existing });
      app.loadTodos();

      app.toggleDone(1);

      expect(storage.setItem).toHaveBeenCalled();
    });

    it("should update the counter after toggling", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task 1", completed: false },
        { id: 2, text: "Task 2", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();
      app.render();

      app.toggleDone(1);

      expect(deps.counter.textContent).toBe("할 일 1개");
    });
  });

  // ===== startEdit =====
  describe("startEdit", () => {
    it("should set editingId and render edit input", () => {
      const existing = JSON.stringify([
        { id: 42, text: "Editable", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();

      app.startEdit(42);

      expect(app.getEditingId()).toBe(42);
      const editInput = deps.todoList.querySelector("#edit-42");
      expect(editInput).not.toBeNull();
    });

    it("should show the current text in the edit input", () => {
      const existing = JSON.stringify([
        { id: 5, text: "Original text", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();

      app.startEdit(5);

      const editInput = deps.todoList.querySelector("#edit-5");
      expect(editInput.value).toBe("Original text");
    });

    it("should save edit when Enter is pressed in edit input", () => {
      const existing = JSON.stringify([
        { id: 10, text: "Press enter", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();

      app.startEdit(10);

      const editInput = deps.todoList.querySelector("#edit-10");
      editInput.value = "Saved via Enter";

      // Simulate Enter keydown
      const event = new KeyboardEvent("keydown", { key: "Enter" });
      editInput.onkeydown(event);

      expect(app.getTodos()[0].text).toBe("Saved via Enter");
      expect(app.getEditingId()).toBeNull();
    });

    it("should not save edit on non-Enter key press", () => {
      const existing = JSON.stringify([
        { id: 11, text: "No save", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();

      app.startEdit(11);

      const editInput = deps.todoList.querySelector("#edit-11");
      editInput.value = "Changed";

      // Simulate a different key
      const event = new KeyboardEvent("keydown", { key: "a" });
      editInput.onkeydown(event);

      // Should still be in editing mode
      expect(app.getEditingId()).toBe(11);
    });
  });

  // ===== saveEdit =====
  describe("saveEdit", () => {
    it("should update the todo text", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Old text", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      // Simulate typing new text
      const editInput = deps.todoList.querySelector("#edit-1");
      editInput.value = "New text";

      app.saveEdit(1);

      expect(app.getTodos()[0].text).toBe("New text");
    });

    it("should reset editingId to null after saving", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Old", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      const editInput = deps.todoList.querySelector("#edit-1");
      editInput.value = "Updated";

      app.saveEdit(1);

      expect(app.getEditingId()).toBeNull();
    });

    it("should not save empty text and show alert", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Keep me", completed: false },
      ]);
      const { app, deps, alertFn } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      const editInput = deps.todoList.querySelector("#edit-1");
      editInput.value = "   ";

      app.saveEdit(1);

      expect(alertFn).toHaveBeenCalledWith("내용을 입력해 주세요!");
      expect(app.getTodos()[0].text).toBe("Keep me");
    });

    it("should save to storage after editing", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Old", completed: false },
      ]);
      const { app, deps, storage } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      const editInput = deps.todoList.querySelector("#edit-1");
      editInput.value = "Edited";

      app.saveEdit(1);

      const lastCall =
        storage.setItem.mock.calls[storage.setItem.mock.calls.length - 1];
      const savedData = JSON.parse(lastCall[1]);
      expect(savedData[0].text).toBe("Edited");
    });

    it("should trim whitespace from edited text", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Old", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      const editInput = deps.todoList.querySelector("#edit-1");
      editInput.value = "  Trimmed text  ";

      app.saveEdit(1);

      expect(app.getTodos()[0].text).toBe("Trimmed text");
    });
  });

  // ===== cancelEdit =====
  describe("cancelEdit", () => {
    it("should reset editingId to null", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task", completed: false },
      ]);
      const { app } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      app.cancelEdit();

      expect(app.getEditingId()).toBeNull();
    });

    it("should not modify the todo text", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Original", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      // Simulate user typing (but not saving)
      const editInput = deps.todoList.querySelector("#edit-1");
      editInput.value = "Changed but cancelled";

      app.cancelEdit();

      expect(app.getTodos()[0].text).toBe("Original");
    });

    it("should re-render in normal mode after cancel", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();
      app.startEdit(1);

      app.cancelEdit();

      // Should no longer show edit input
      const editInput = deps.todoList.querySelector("#edit-1");
      expect(editInput).toBeNull();
      // Should show the normal text
      expect(deps.todoList.innerHTML).toContain("Task");
    });
  });

  // ===== deleteTodo =====
  describe("deleteTodo", () => {
    it("should remove the todo with the given id", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Delete me", completed: false },
        { id: 2, text: "Keep me", completed: false },
      ]);
      const { app } = setup({ todos: existing });
      app.loadTodos();

      app.deleteTodo(1);

      expect(app.getTodos()).toHaveLength(1);
      expect(app.getTodos()[0].text).toBe("Keep me");
    });

    it("should save to storage after deleting", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Task", completed: false },
      ]);
      const { app, storage } = setup({ todos: existing });
      app.loadTodos();

      app.deleteTodo(1);

      const lastCall =
        storage.setItem.mock.calls[storage.setItem.mock.calls.length - 1];
      const savedData = JSON.parse(lastCall[1]);
      expect(savedData).toHaveLength(0);
    });

    it("should show empty message after deleting the last todo", () => {
      const existing = JSON.stringify([
        { id: 1, text: "Last one", completed: false },
      ]);
      const { app, deps } = setup({ todos: existing });
      app.loadTodos();

      app.deleteTodo(1);

      expect(deps.todoList.innerHTML).toContain("아직 할 일이 없어요");
      expect(deps.counter.textContent).toBe("할 일 0개");
    });

    it("should not affect other todos when deleting", () => {
      const existing = JSON.stringify([
        { id: 1, text: "First", completed: false },
        { id: 2, text: "Second", completed: true },
        { id: 3, text: "Third", completed: false },
      ]);
      const { app } = setup({ todos: existing });
      app.loadTodos();

      app.deleteTodo(2);

      const todos = app.getTodos();
      expect(todos).toHaveLength(2);
      expect(todos[0].id).toBe(1);
      expect(todos[1].id).toBe(3);
    });
  });

  // ===== Integration-style tests =====
  describe("Integration", () => {
    it("should handle full workflow: add -> toggle -> edit -> delete", () => {
      const { app, deps } = setup();
      jest.setSystemTime(new Date("2024-01-01T00:00:00.000Z"));

      // Add
      deps.todoInput.value = "Integration test";
      app.addTodo();
      expect(app.getTodos()).toHaveLength(1);

      const id = app.getTodos()[0].id;

      // Toggle complete
      app.toggleDone(id);
      expect(app.getTodos()[0].completed).toBe(true);

      // Start edit
      app.startEdit(id);
      expect(app.getEditingId()).toBe(id);

      // Save edit
      const editInput = deps.todoList.querySelector(`#edit-${id}`);
      editInput.value = "Updated task";
      app.saveEdit(id);
      expect(app.getTodos()[0].text).toBe("Updated task");

      // Delete
      app.deleteTodo(id);
      expect(app.getTodos()).toHaveLength(0);
    });

    it("should persist and restore state across instances", () => {
      const sharedStore = {};
      const storage1 = {
        getItem: (key) => sharedStore[key] || null,
        setItem: (key, value) => {
          sharedStore[key] = value;
        },
      };

      // First instance: add a todo
      document.body.innerHTML = `
        <input type="text" id="todoInput" />
        <button id="addBtn">추가</button>
        <p id="counter"></p>
        <ul id="todoList"></ul>
      `;
      const app1 = createTodoApp({
        todoInput: document.querySelector("#todoInput"),
        addBtn: document.querySelector("#addBtn"),
        todoList: document.querySelector("#todoList"),
        counter: document.querySelector("#counter"),
        storage: storage1,
        alertFn: jest.fn(),
      });

      document.querySelector("#todoInput").value = "Persistent task";
      jest.setSystemTime(new Date("2024-06-01T00:00:00.000Z"));
      app1.addTodo();

      // Second instance: load from storage
      document.body.innerHTML = `
        <input type="text" id="todoInput" />
        <button id="addBtn">추가</button>
        <p id="counter"></p>
        <ul id="todoList"></ul>
      `;
      const app2 = createTodoApp({
        todoInput: document.querySelector("#todoInput"),
        addBtn: document.querySelector("#addBtn"),
        todoList: document.querySelector("#todoList"),
        counter: document.querySelector("#counter"),
        storage: storage1,
        alertFn: jest.fn(),
      });

      app2.loadTodos();
      expect(app2.getTodos()).toHaveLength(1);
      expect(app2.getTodos()[0].text).toBe("Persistent task");
    });
  });
});
