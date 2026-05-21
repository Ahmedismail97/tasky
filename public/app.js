// ---------- state ----------
const API = '/api/tasks';
let tasks = [];
let filter = 'all';

// ---------- DOM refs ----------
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const empty = document.getElementById('empty');
const count = document.getElementById('count');
const filterButtons = document.querySelectorAll('.filter');
const toastEl = document.getElementById('toast');

// ---------- toast helper ----------
let toastTimer;
function toast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.toggle('is-error', isError);
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
}

// ---------- API helpers ----------
async function api(path = '', options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.status === 204 ? null : res.json();
}

async function loadTasks() {
  try {
    tasks = await api();
    render();
  } catch (err) {
    toast('Could not load tasks. Is the server running?', true);
    console.error(err);
  }
}

async function createTask(title) {
  try {
    const task = await api('', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    tasks.unshift(task);
    render();
  } catch (err) {
    toast(err.message, true);
  }
}

async function updateTask(id, updates) {
  try {
    const updated = await api(`/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    tasks = tasks.map((t) => (t._id === id ? updated : t));
    render();
  } catch (err) {
    toast(err.message, true);
  }
}

async function deleteTask(id) {
  try {
    await api(`/${id}`, { method: 'DELETE' });
    tasks = tasks.filter((t) => t._id !== id);
    render();
    toast('Task removed');
  } catch (err) {
    toast(err.message, true);
  }
}

// ---------- render ----------
function render() {
  const visible = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  list.innerHTML = '';
  visible.forEach((task) => list.appendChild(renderTask(task)));

  const remaining = tasks.filter((t) => !t.completed).length;
  count.textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} left`;

  empty.hidden = visible.length > 0;
}

function renderTask(task) {
  const li = document.createElement('li');
  li.className = 'task';
  li.dataset.id = task._id;

  // checkbox
  const check = document.createElement('input');
  check.type = 'checkbox';
  check.className = 'task__check';
  check.checked = task.completed;
  check.addEventListener('change', () => updateTask(task._id, { completed: check.checked }));

  // title (double-click to edit)
  const title = document.createElement('span');
  title.className = 'task__title' + (task.completed ? ' is-done' : '');
  title.textContent = task.title;
  title.title = 'Double-click to edit';
  title.addEventListener('dblclick', () => startEdit(li, task));

  // delete
  const del = document.createElement('button');
  del.className = 'task__delete';
  del.innerHTML = '&times;';
  del.setAttribute('aria-label', 'Delete task');
  del.addEventListener('click', () => deleteTask(task._id));

  li.append(check, title, del);
  return li;
}

function startEdit(li, task) {
  const titleEl = li.querySelector('.task__title');
  const editor = document.createElement('input');
  editor.type = 'text';
  editor.className = 'task__edit';
  editor.value = task.title;
  editor.maxLength = 200;

  const finish = (save) => {
    const newTitle = editor.value.trim();
    if (save && newTitle && newTitle !== task.title) {
      updateTask(task._id, { title: newTitle });
    } else {
      render();
    }
  };

  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  editor.addEventListener('blur', () => finish(true));

  titleEl.replaceWith(editor);
  editor.focus();
  editor.setSelectionRange(editor.value.length, editor.value.length);
}

// ---------- events ----------
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  createTask(title);
  input.value = '';
  input.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    filter = btn.dataset.filter;
    render();
  });
});

// ---------- init ----------
loadTasks();
