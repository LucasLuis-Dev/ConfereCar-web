import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/catalog/catalog.routes').then((m) => m.CATALOG_ROUTES),
  },
  {
    path: 'guia-de-compra',
    loadChildren: () =>
      import('./features/buying-guide/buying-guide.routes').then((m) => m.BUYING_GUIDE_ROUTES),
  },
  {
    path: 'guia-de-motores',
    loadChildren: () =>
      import('./features/engine-guide/engine-guide.routes').then((m) => m.ENGINE_GUIDE_ROUTES),
  },
  {
    path: 'comparar',
    loadChildren: () =>
      import('./features/compare/compare.routes').then((m) => m.COMPARE_ROUTES),
  },
  {
    path: 'carros/:brandSlug/:generationSlug/checklist',
    loadChildren: () =>
      import('./features/checklist/checklist.routes').then((m) => m.CHECKLIST_ROUTES),
  },
  {
    path: 'carros/:brandSlug/:generationSlug',
    loadChildren: () =>
      import('./features/vehicle-detail/vehicle-detail.routes').then(
        (m) => m.VEHICLE_DETAIL_ROUTES,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
