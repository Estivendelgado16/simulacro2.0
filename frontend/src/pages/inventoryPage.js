import {
  getInventory,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
} from '../services/api.js';
import { showToast } from '../components/toast.js';

const emptyForm = {
  name_vehicle: '',
  count: 0,
  stock: 0,
  number_plate: ''
};

export function renderInventoryPage() {
  return `
    <section class="grid cols-2">
      <article class="card">
        <h2 id="form-title">Crear vehiculo</h2>
        <form id="vehicle-form" class="form">
          <input type="hidden" id="vehicle-id" />

          <label>Nombre del vehiculo</label>
          <input id="name_vehicle" name="name_vehicle" required />

          <label>Cantidad</label>
          <input id="count" name="count" type="number" min="0" required />

          <label>Stock</label>
          <input id="stock" name="stock" type="number" min="0" required />

          <label>Placa</label>
          <input id="number_plate" name="number_plate" required />

          <div class="actions">
            <button type="submit" class="btn primary">Guardar</button>
            <button type="button" id="clear-btn" class="btn ghost">Limpiar</button>
          </div>
        </form>
      </article>

      <article class="card">
        <h2>Buscar por ID</h2>
        <form id="search-form" class="inline-form">
          <input id="search-id" type="number" min="1" placeholder="Ej: 1" required />
          <button class="btn">Buscar</button>
        </form>
        <pre id="search-result" class="result-box">Sin busqueda</pre>
      </article>
    </section>

    <section class="card">
      <div class="row-between">
        <h2>Listado de inventario</h2>
        <button id="refresh-btn" class="btn ghost">Recargar</button>
      </div>
      <div class="table-wrap">
        <table id="inventory-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Cantidad</th>
              <th>Stock</th>
              <th>Placa</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody id="inventory-tbody"></tbody>
        </table>
      </div>
    </section>
  `;
}

export async function mountInventoryPage() {
  const form = document.getElementById('vehicle-form');
  const searchForm = document.getElementById('search-form');
  const refreshBtn = document.getElementById('refresh-btn');
  const clearBtn = document.getElementById('clear-btn');

  form.addEventListener('submit', onSave);
  searchForm.addEventListener('submit', onSearch);
  refreshBtn.addEventListener('click', loadInventory);
  clearBtn.addEventListener('click', clearForm);

  document.getElementById('inventory-tbody').addEventListener('click', onTableAction);

  await loadInventory();
}

async function onSave(event) {
  event.preventDefault();

  const id = document.getElementById('vehicle-id').value;
  const data = {
    name_vehicle: document.getElementById('name_vehicle').value.trim(),
    count: Number(document.getElementById('count').value),
    stock: Number(document.getElementById('stock').value),
    number_plate: document.getElementById('number_plate').value.trim()
  };

  try {
    if (id) {
      await updateVehicle(id, data);
      showToast('Vehiculo actualizado', 'success');
    } else {
      await createVehicle(data);
      showToast('Vehiculo creado', 'success');
    }
    clearForm();
    await loadInventory();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function onSearch(event) {
  event.preventDefault();
  const id = document.getElementById('search-id').value;
  const resultNode = document.getElementById('search-result');

  try {
    const vehicle = await getVehicleById(id);
    resultNode.textContent = JSON.stringify(vehicle, null, 2);
  } catch (error) {
    resultNode.textContent = error.message;
    showToast(error.message, 'error');
  }
}

async function loadInventory() {
  const tbody = document.getElementById('inventory-tbody');
  tbody.innerHTML = '<tr><td colspan="6">Cargando...</td></tr>';

  try {
    const rows = await getInventory();
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6">No hay registros</td></tr>';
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
            <td>
              <button class="btn small" data-action="edit" data-id="${row.id}">Editar</button>
              <button class="btn small danger" data-action="delete" data-id="${row.id}">Eliminar</button>
            </td>
          </tr>
        `
      )
      .join('');
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6">${error.message}</td></tr>`;
    showToast(error.message, 'error');
  }
}

async function onTableAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === 'delete') {
    const isConfirmed = window.confirm('Deseas eliminar este vehiculo?');
    if (!isConfirmed) return;

    try {
      await deleteVehicle(id);
      showToast('Vehiculo eliminado', 'success');
      await loadInventory();
    } catch (error) {
      showToast(error.message, 'error');
    }
    return;
  }

  if (action === 'edit') {
    try {
      const vehicle = await getVehicleById(id);
      fillForm(vehicle);
      showToast('Formulario cargado para edicion');
    } catch (error) {
      showToast(error.message, 'error');
    }
  }
}

function fillForm(vehicle) {
  document.getElementById('form-title').textContent = `Editar vehiculo #${vehicle.id}`;
  document.getElementById('vehicle-id').value = vehicle.id;
  document.getElementById('name_vehicle').value = vehicle.name_vehicle ?? '';
  document.getElementById('count').value = vehicle.count ?? 0;
  document.getElementById('stock').value = vehicle.stock ?? 0;
  document.getElementById('number_plate').value = vehicle.number_plate ?? '';
}

function clearForm() {
  document.getElementById('form-title').textContent = 'Crear vehiculo';
  document.getElementById('vehicle-id').value = '';
  Object.entries(emptyForm).forEach(([key, value]) => {
    document.getElementById(key).value = value;
  });
}
