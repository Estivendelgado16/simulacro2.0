import { getInventory } from '../services/api.js';
import { showToast } from '../components/toast.js';

let refreshTimer = null;

export function renderHomePage() {
  return `
    <section class="card">
      <div class="row-between">
        <h2>Inventario</h2>
        <button id="home-refresh-btn" class="btn ghost">Recargar</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Cantidad</th>
              <th>Stock</th>
              <th>Placa</th>
            </tr>
          </thead>
          <tbody id="home-inventory-tbody">
            <tr><td colspan="5">Cargando...</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export async function mountHomePage() {
  const tbody = document.getElementById('home-inventory-tbody');
  const refreshBtn = document.getElementById('home-refresh-btn');

  const load = (silent = false) => loadInventory(tbody, silent);
  refreshBtn.addEventListener('click', () => load(false));
  window.addEventListener('inventory:updated', () => load(true));

  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = setInterval(() => load(true), 5000);

  await load(true);
}

async function loadInventory(tbody, silent = false) {
  try {
    const rows = await getInventory();

    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="5">No hay registros</td></tr>';
      return;
    }

    tbody.innerHTML = rows
      .map(
        (row) => `
        <tr>
          <td>${row.id}</td>
          <td>${row.name_vehicle ?? ''}</td>
          <td>${row.count ?? 0}</td>
          <td>${row.stock ?? 0}</td>
          <td>${row.number_plate ?? ''}</td>
        </tr>
      `
      )
      .join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5">${error.message}</td></tr>`;
    if (!silent) showToast(error.message, 'error');
  }
}
