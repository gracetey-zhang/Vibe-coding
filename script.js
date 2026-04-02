const STORAGE_KEY = 'todo-items-v1';

const inputEl = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoListEl = document.getElementById('todoList');
const pendingCountEl = document.getElementById('pendingCount');
const completedCountEl = document.getElementById('completedCount');

let todos = loadTodos();

render();

addBtn.addEventListener('click', addTodoFromInput);
inputEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    addTodoFromInput();
  }
});

function addTodoFromInput() {
  const text = inputEl.value.trim();
  if (!text) return;

  const todo = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    text,
    completed: false,
  };

  todos.unshift(todo);
  persistTodos();
  render();
  inputEl.value = '';
  inputEl.focus();
}

function toggleTodo(id) {
  todos = todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));
  persistTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  persistTodos();
  render();
}

function render() {
  todoListEl.innerHTML = '';

  for (const todo of todos) {
    const itemEl = document.createElement('li');
    itemEl.className = `todo-item${todo.completed ? ' completed' : ''}`;

    const checkboxEl = document.createElement('input');
    checkboxEl.type = 'checkbox';
    checkboxEl.checked = todo.completed;
    checkboxEl.setAttribute('aria-label', `标记任务：${todo.text}`);
    checkboxEl.addEventListener('change', () => toggleTodo(todo.id));

    const textEl = document.createElement('span');
    textEl.className = 'todo-text';
    textEl.textContent = todo.text;

    const deleteBtnEl = document.createElement('button');
    deleteBtnEl.type = 'button';
    deleteBtnEl.className = 'delete-btn';
    deleteBtnEl.textContent = '删除';
    deleteBtnEl.setAttribute('aria-label', `删除任务：${todo.text}`);
    deleteBtnEl.addEventListener('click', () => deleteTodo(todo.id));

    itemEl.append(checkboxEl, textEl, deleteBtnEl);
    todoListEl.appendChild(itemEl);
  }

  const completedCount = todos.filter((todo) => todo.completed).length;
  const pendingCount = todos.length - completedCount;
  completedCountEl.textContent = String(completedCount);
  pendingCountEl.textContent = String(pendingCount);
}

function persistTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.text === 'string' &&
        typeof item.completed === 'boolean'
    );
  } catch {
    return [];
  }
}
