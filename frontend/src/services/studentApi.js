const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);

  if (!res.ok) {
    let body = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }

    const err = new Error(body?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = Array.isArray(body?.details) ? body.details : [];
    throw err;
  }

  if (res.status === 204) {
    return null;
  }

  return res.json();
}

export function getStudents(params = {}) {
  const query = new URLSearchParams();

  if (params.search && String(params.search).trim() !== '') {
    query.set('search', String(params.search).trim());
  }
  if (params.class && String(params.class).trim() !== '') {
    query.set('class', String(params.class).trim());
  }
  if (params.stream && String(params.stream).trim() !== '') {
    query.set('stream', String(params.stream).trim());
  }

  const queryString = query.toString();
  const path = queryString ? `/students?${queryString}` : '/students';
  return request(path);
}

export function getStudentById(id) {
  return request(`/students/${id}`);
}

export function createStudent(payload) {
  return request('/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function updateStudent(id, payload) {
  return request(`/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function deleteStudent(id) {
  return request(`/students/${id}`, {
    method: 'DELETE',
  });
}
