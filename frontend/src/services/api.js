import { API_BASE_URL } from '../config/api.js';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const contentType = response.headers.get('content-type') || '';

  let payload;
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else {
    payload = await response.text();
  }

  if (!response.ok) {
    const message = payload?.error || payload?.mensaje || 'Error inesperado en la API';
    throw new Error(message);
  }

  return payload;
}

export function getInventory() {
  return request('/');
}

export function getVehicleById(id) {
  return request(`/${id}`);
}

export function createVehicle(data) {
  return request('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export function updateVehicle(id, data) {
  return request(`/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export function deleteVehicle(id) {
  return request(`/${id}`, { method: 'DELETE' });
}

export function uploadInventory(file) {
  const formData = new FormData();
  formData.append('archivo', file);

  return request('/upload-inventary', {
    method: 'POST',
    body: formData
  });
}

export async function downloadTemplate() {
  const response = await fetch(`${API_BASE_URL}/template`);
  if (!response.ok) throw new Error('No se pudo descargar la plantilla');
  const blob = await response.blob();
  return blob;
}

export async function downloadExport() {
  const response = await fetch(`${API_BASE_URL}/export-inventary`);
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'No se pudo exportar inventario');
  }
  const blob = await response.blob();
  return blob;
}
