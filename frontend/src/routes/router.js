import { renderLayout } from '../components/layout.js';
import { notFoundRoute, routes } from './routes.js';

const app = document.getElementById('app');

function getRoute(pathname) {
  return routes.find((route) => route.path === pathname) || notFoundRoute;
}

function normalizePath(path) {
  return path.endsWith('/') && path !== '/' ? path.slice(0, -1) : path;
}

export async function navigateTo(path) {
  const normalized = normalizePath(path);
  history.pushState({}, '', normalized);
  await renderRoute();
}

export async function renderRoute() {
  const currentPath = normalizePath(window.location.pathname);
  const route = getRoute(currentPath);

  document.title = `${route.title} | Inventario Vehicular`;
  app.innerHTML = renderLayout(route.render(), route.path === '*' ? currentPath : route.path);

  if (typeof route.mount === 'function') {
    await route.mount();
  }
}

export function initRouter() {
  window.addEventListener('popstate', renderRoute);

  document.addEventListener('click', async (event) => {
    const link = event.target.closest('a[data-link]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href?.startsWith('/')) return;

    event.preventDefault();
    await navigateTo(href);
  });
}
