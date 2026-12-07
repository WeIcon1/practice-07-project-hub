export const statuses = ['new', 'in_progress', 'done'];
export const state = {
  projects: [], query: '', filter: 'all', sort: 'original',
  theme: null, phase: 'loading', warning: ''
};

export function validProjects(projects) {
  if (!Array.isArray(projects)) return false;
  const ids = new Set();
  return projects.every(project => {
    if (!project || typeof project !== 'object') return false;
    const {id, title, description, status, progress} = project;
    if (typeof id !== 'string' || !id || ids.has(id) ||
        typeof title !== 'string' || typeof description !== 'string' ||
        !statuses.includes(status) || !Number.isInteger(progress)) return false;
    ids.add(id);
    if (status === 'new') return progress === 0;
    if (status === 'done') return progress === 100;
    return progress > 0 && progress < 100;
  });
}

export function getVisibleProjects() {
  const query = state.query.trim().toLocaleLowerCase('ru');
  const visible = state.projects.filter(project =>
    (state.filter === 'all' || project.status === state.filter) &&
    [project.title, project.description].some(text =>
      text.toLocaleLowerCase('ru').includes(query))
  );
  if (state.sort === 'title') visible.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  if (state.sort === 'progress') visible.sort((a, b) => b.progress - a.progress);
  return visible;
}

export function getStats() {
  return {
    total: state.projects.length,
    working: state.projects.filter(project => project.status === 'in_progress').length,
    done: state.projects.filter(project => project.status === 'done').length
  };
}

export function addProject(title, description) {
  let id;
  do {
    id = crypto.randomUUID();
  } while (state.projects.some(project => project.id === id));
  state.projects.push({id, title, description, status: 'new', progress: 0});
}

export function changeStatus(id, status) {
  const project = state.projects.find(item => item.id === id);
  if (!project || !statuses.includes(status)) return;
  project.status = status;
  if (status === 'new') project.progress = 0;
  else if (status === 'done') project.progress = 100;
  else if (project.progress < 1 || project.progress > 99) project.progress = 50;
}

export function removeProject(id) {
  state.projects = state.projects.filter(project => project.id !== id);
}
