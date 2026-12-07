import {state, addProject, changeStatus, removeProject, validProjects} from './state.js';
import {readStorage, writeStorage} from './storage.js';
import {render, renderTheme, systemTheme} from './render.js';

const byId = id => document.getElementById(id);
const list = byId('projects');
const dialog = byId('dialog');
const form = byId('form');
const add = byId('add');

async function loadProjects() {
  state.phase = 'loading';
  state.warning = '';
  render();

  let saved;
  try {
    saved = readStorage();
  } catch {
    state.warning = 'Не удалось прочитать сохранённые данные. Загружаются исходные проекты.';
  }

  try {
    if (saved) {
      state.projects = saved.projects;
      state.theme = saved.theme;
    } else {
      const response = await fetch('./data/projects.json');
      if (!response.ok) throw new Error('Ошибка HTTP ' + response.status);
      const projects = await response.json();
      if (!validProjects(projects)) throw new Error('Некорректный список проектов');
      state.projects = projects;
    }
    state.phase = 'success';
  } catch {
    state.phase = 'error';
  }
  render();
}

function saveAndRender() {
  state.warning = writeStorage(state.projects, state.theme)
    ? ''
    : 'Не удалось сохранить изменения. Они доступны до закрытия или перезагрузки страницы.';
  render();
}

function resetFilters() {
  state.query = '';
  state.filter = 'all';
}

function bindEvents() {
  for (const [id, event] of [['query', 'input'], ['filter', 'change'], ['sort', 'change']]) {
    byId(id).addEventListener(event, ({target}) => {
      state[id] = target.value;
      render();
    });
  }

  byId('retry').addEventListener('click', async () => {
    await loadProjects();
    byId(state.phase === 'success' ? 'query' : 'retry').focus();
  });
  byId('reset').addEventListener('click', () => {
    resetFilters();
    render();
    byId('query').focus();
  });

  add.addEventListener('click', () => {
    form.reset();
    byId('form-error').textContent = '';
    dialog.showModal();
  });
  byId('cancel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => add.focus());

  form.addEventListener('submit', event => {
    event.preventDefault();
    const titleField = form.elements.namedItem('title');
    const descriptionField = form.elements.namedItem('description');
    const title = titleField.value.trim();
    const description = descriptionField.value.trim();
    if (title.length < 3 || title.length > 80) {
      byId('form-error').textContent = 'Введите название длиной от 3 до 80 символов.';
      titleField.focus();
      return;
    }
    if (description.length < 5 || description.length > 240) {
      byId('form-error').textContent = 'Введите описание длиной от 5 до 240 символов.';
      descriptionField.focus();
      return;
    }
    addProject(title, description);
    form.reset();
    resetFilters();
    dialog.close();
    saveAndRender();
  });

  list.addEventListener('change', ({target}) => {
    if (!target.matches('select[data-action="status"]')) return;
    const id = target.closest('.project').dataset.id;
    changeStatus(id, target.value);
    saveAndRender();
    const card = Array.from(list.children).find(item => item.dataset.id === id);
    (card?.querySelector('select') ?? byId('filter')).focus();
  });

  list.addEventListener('click', ({target}) => {
    const button = target.closest('button[data-action="delete"]');
    if (!button || !list.contains(button)) return;
    const card = button.closest('.project');
    const {id} = card.dataset;
    const project = state.projects.find(item => item.id === id);
    if (!window.confirm('Удалить проект «' + project.title + '»?')) return;
    const index = Array.from(list.children).indexOf(card);
    removeProject(id);
    saveAndRender();
    const neighbor = list.children[Math.min(index, list.children.length - 1)];
    (neighbor?.querySelector('button') ?? add).focus();
  });

  byId('theme').addEventListener('click', () => {
    state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    saveAndRender();
  });
  systemTheme.addEventListener('change', renderTheme);
}

bindEvents();
loadProjects();
