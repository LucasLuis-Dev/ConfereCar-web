import { Routes } from '@angular/router';

export const ENGINE_GUIDE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/engine-guide/engine-guide.page').then((m) => m.EngineGuidePage),
  },
];
