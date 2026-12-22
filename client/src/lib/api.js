const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api';
export async function api(path, { token, method='GET', body } = {}) {
  let response;
  try {
    response = await fetch(base + path, { method, headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body !== undefined ? {'Content-Type':'application/json'} : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
  } catch { throw new Error('Cannot reach the server. Check that the API is running.'); }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed (' + response.status + ').');
    error.status = response.status;
    throw error;
  }
  return data;
}
