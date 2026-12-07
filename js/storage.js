import {validProjects} from './state.js';

const KEY = 'project-hub:v1';

export function readStorage() {
  const raw = localStorage.getItem(KEY);
  if (raw === null) return null;
  const saved = JSON.parse(raw);
  if (!saved || !validProjects(saved.projects) ||
      ![null, 'light', 'dark'].includes(saved.theme)) {
    throw new Error('Некорректное сохранение');
  }
  return saved;
}

export function writeStorage(projects, theme) {
  try {
    localStorage.setItem(KEY, JSON.stringify({projects, theme}));
    return true;
  } catch {
    return false;
  }
}
