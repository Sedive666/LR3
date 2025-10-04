import { apiFetch } from './base';
export function login(email, password) {
  return apiFetch('/auth/login', { method:'POST', body: JSON.stringify({ email, password }) });
}
