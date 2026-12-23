import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/catalog/catalog.routes').then((m) => m.CATALOG_ROUTES),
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
