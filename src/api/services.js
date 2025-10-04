import { apiFetch } from './base';
export function getServices(){ return apiFetch('/services'); }
