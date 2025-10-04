import { apiFetch } from './base';
export function createAppointment(service_id, appointment_time = new Date().toISOString()) {
  return apiFetch('/appointments', { method:'POST', body: JSON.stringify({ service_id, appointment_time }) });
}
