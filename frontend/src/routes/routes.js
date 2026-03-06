import { mountHomePage, renderHomePage } from '../pages/homePage.js';
import { mountInventoryPage, renderInventoryPage } from '../pages/inventoryPage.js';
import { mountMigrationPage, renderMigrationPage } from '../pages/migrationPage.js';
import { renderNotFoundPage } from '../pages/notFoundPage.js';

export const routes = [
  {
    path: '/',
    title: 'Inicio',
    render: renderHomePage,
    mount: mountHomePage
  },
  {
    path: '/inventario',
    title: 'Inventario',
    render: renderInventoryPage,
    mount: mountInventoryPage
  },
  {
    path: '/migracion',
    title: 'Migracion',
    render: renderMigrationPage,
    mount: mountMigrationPage
  }
];

export const notFoundRoute = {
  path: '*',
  title: '404',
  render: renderNotFoundPage
};
