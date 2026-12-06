const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://focus-fuel-backend-mia.onrender.com/api'
).replace(/\/+$/, '');

const DEFAULT_TIMEOUT_MS = 15000;

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || DEFAULT_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const message = data?.error || data?.message || `Request failed (${response.status}).`;
      throw new Error(message);
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. The backend server may be waking up or unavailable.');
    }
    if (err instanceof TypeError) {
      throw new Error('Unable to reach the backend server. Please check that the API is running.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export function fetchLogs() {
  return request('/logs');
}

export function createLog(payload) {
  return request('/logs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deleteLog(id) {
  return request(`/logs/${id}`, {
    method: 'DELETE',
  });
}

export function fetchGoals() {
  return request('/goals');
}

export function createGoal(payload) {
  return request('/goals', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateGoal(id, updates) {
  return request(`/goals/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export function deleteGoal(id) {
  return request(`/goals/${id}`, {
    method: 'DELETE',
  });
}
