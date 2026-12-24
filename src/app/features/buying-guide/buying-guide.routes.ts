import { Routes } from '@angular/router';

export const BUYING_GUIDE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/buying-guide/buying-guide.page').then((m) => m.BuyingGuidePage),
  },
];
