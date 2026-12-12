import api from './axios';

export async function fetchTasks(params = {}) {
  const query = {
    tzOffset: new Date().getTimezoneOffset(),
  };
  if (params.search) query.search = params.search;
  if (params.status && params.status !== 'all') query.status = params.status;
  if (params.tag && params.tag !== 'all') query.tag = params.tag;
  if (params.date) query.date = params.date;

  const { data } = await api.get('/tasks', { params: query });
  return data;
}

export async function fetchTaskById(id) {
  const { data } = await api.get(`/tasks/${id}`);
  return data;
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload, {
    params: { tzOffset: new Date().getTimezoneOffset() },
  });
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
