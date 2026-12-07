import {state, getVisibleProjects, getStats} from './state.js';

export const systemTheme = matchMedia('(prefers-color-scheme: dark)');

export function renderTheme() {
  const theme = state.theme ?? (systemTheme.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  document.getElementById('theme').setAttribute('aria-pressed', String(theme === 'dark'));
}

export function render() {
  const ready = state.phase === 'success';
  const visible = ready ? getVisibleProjects() : [];
  const filtered = Boolean(state.query.trim()) || state.filter !== 'all';
  const message = document.getElementById('message');
  const warning = document.getElementById('warning');
  const list = document.getElementById('projects');
  const template = document.getElementById('project-template');

  renderTheme();
  warning.textContent = state.warning;
  warning.hidden = !state.warning;

  for (const [id, count] of Object.entries(getStats())) {
    document.getElementById(id).textContent = ready ? count : '—';
  }

  for (const id of ['query', 'filter', 'sort', 'add', 'theme']) {
    document.getElementById(id).disabled = !ready;
  }
  document.getElementById('query').value = state.query;
  document.getElementById('filter').value = state.filter;
  document.getElementById('sort').value = state.sort;
  document.getElementById('retry').hidden = state.phase !== 'error';
  document.getElementById('reset').hidden = !(ready && !visible.length && filtered);
  list.setAttribute('aria-busy', String(state.phase === 'loading'));

  let text = '';
  if (state.phase === 'loading') text = 'Загрузка проектов…';
  else if (state.phase === 'error') text = 'Не удалось загрузить проекты.';
  else if (!visible.length) text = filtered ? 'Проекты по заданным условиям не найдены.' : 'Проектов пока нет.';
  message.textContent = text;
  message.classList.toggle('has-message', Boolean(text));

  const fragment = document.createDocumentFragment();
  for (const project of visible) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.dataset.id = project.id;
    card.querySelector('h2').textContent = project.title;
    card.querySelector('p').textContent = project.description;
    card.querySelector('select').value = project.status;
    card.querySelector('progress').value = project.progress;
    card.querySelector('.percent').textContent = project.progress + '%';
    card.querySelector('button').setAttribute('aria-label', 'Удалить проект «' + project.title + '»');
    fragment.append(card);
  }
  list.replaceChildren(fragment);
}
