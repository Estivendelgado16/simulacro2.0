import { downloadExport, downloadTemplate, uploadInventory } from '../services/api.js';
import { showToast } from '../components/toast.js';

export function renderMigrationPage() {
  return `
    <section class="grid cols-2">
      <article class="card">
        <h2>Importar inventario</h2>
        <p>Sube un archivo <strong>CSV, XLS o XLSX</strong> usando el campo <code>archivo</code>.</p>
        <form id="upload-form" class="form">
          <input id="inventory-file" type="file" accept=".csv,.xls,.xlsx" required />
          <button class="btn primary">Subir y procesar</button>
        </form>
        <pre id="upload-result" class="result-box">Sin importaciones</pre>
      </article>

      <article class="card">
        <h2>Exportar y plantilla</h2>
        <p>Descarga el inventario actual o la plantilla base para cargar datos.</p>
        <div class="actions vertical">
          <button id="export-btn" class="btn">Exportar inventario CSV</button>
          <button id="template-btn" class="btn ghost">Descargar plantilla CSV</button>
        </div>
      </article>
    </section>
  `;
}

export function mountMigrationPage() {
  document.getElementById('upload-form').addEventListener('submit', onUpload);
  document.getElementById('export-btn').addEventListener('click', onExport);
  document.getElementById('template-btn').addEventListener('click', onTemplate);
}

async function onUpload(event) {
  event.preventDefault();

  const input = document.getElementById('inventory-file');
  const resultNode = document.getElementById('upload-result');
  const file = input.files?.[0];

  if (!file) {
    showToast('Selecciona un archivo primero', 'error');
    return;
  }

  try {
    const result = await uploadInventory(file);
    resultNode.textContent = JSON.stringify(result, null, 2);
    showToast('Importacion completada', 'success');
    window.dispatchEvent(new Event('inventory:updated'));
    input.value = '';
  } catch (error) {
    resultNode.textContent = error.message;
    showToast(error.message, 'error');
  }
}

async function onExport() {
  try {
    const blob = await downloadExport();
    downloadBlob(blob, 'inventario_exportado.csv');
    showToast('Exportacion lista', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function onTemplate() {
  try {
    const blob = await downloadTemplate();
    downloadBlob(blob, 'plantilla_inventario.csv');
    showToast('Plantilla descargada', 'success');
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
