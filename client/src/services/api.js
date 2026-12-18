const API_BASE = '/api'
const localDate = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
async function request(path, options = {}) {
  let response
  try { response = await fetch(`${API_BASE}${path}`, { headers: { 'Content-Type': 'application/json', ...options.headers }, ...options }) }
  catch { throw new Error('Could not reach the server. Check that the API is running.') }
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.error || 'Something went wrong.')
  return payload
}
export const api = {
  getDashboard: () => request(`/dashboard?date=${localDate()}`),
  createHabit: (name, icon) => request('/habits', { method: 'POST', body: JSON.stringify({ name, icon }) }),
  updateHabit: (id, name) => request(`/habits/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
  toggleHabit: (id) => request(`/habits/${id}/complete`, { method: 'POST', body: JSON.stringify({ date: localDate() }) }),
  deleteHabit: (id) => request(`/habits/${id}`, { method: 'DELETE' }),
  createTask: (name) => request('/tasks', { method: 'POST', body: JSON.stringify({ name, date: localDate() }) }),
  updateTask: (id, name) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ name }) }),
  toggleTask: (id) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify({ toggle: true }) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
}
