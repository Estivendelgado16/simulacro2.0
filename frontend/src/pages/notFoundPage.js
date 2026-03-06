export function renderNotFoundPage() {
  return `
    <section class="card">
      <h2>404</h2>
      <p>La ruta solicitada no existe en esta SPA.</p>
      <a href="/" data-link class="btn">Volver al inicio</a>
    </section>
  `;
}
