const links = [
  { href: '/', label: 'Inicio' },
  { href: '/inventario', label: 'Inventario' },
  { href: '/migracion', label: 'Migracion' }
];

export function renderLayout(content, currentPath) {
  const nav = links
    .map(
      (link) =>
        `<a href="${link.href}" data-link class="nav-link ${currentPath === link.href ? 'active' : ''}">${link.label}</a>`
    )
    .join('');

  return `
    <div class="app-shell">
      <header class="topbar">
        <h1>Inventario Vehicular</h1>
        <nav class="nav">${nav}</nav>
      </header>
      <main class="main-content">${content}</main>
    </div>
  `;
}
