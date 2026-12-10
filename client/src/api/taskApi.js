import api from './axios';

export async function fetchTasks(params = {}) {
  const query = {};
  if (params.search) query.search = params.search;
  if (params.status && params.status !== 'all') query.status = params.status;
  if (params.tag && params.tag !== 'all') query.tag = params.tag;

  const { data } = await api.get('/tasks', { params: query });
  return data;
}

export async function fetchTaskById(id) {
  const { data } = await api.get(`/tasks/${id}`);
  return data;
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data;
}

export async function updateTask(id, payload) {
  const { data } = await api.patch(`/tasks/${id}`, payload);
  return data;
}

export async function deleteTask(id) {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
}
