import { Routes } from '@angular/router';

export const TRANSMISSION_GUIDE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/transmission-guide/transmission-guide.page').then(
        (m) => m.TransmissionGuidePage,
      ),
  },
];
