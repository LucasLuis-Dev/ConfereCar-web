import { Routes } from '@angular/router';
import { validSlugGuard } from '../../core/guards/valid-slug.guard';

export const VEHICLE_DETAIL_ROUTES: Routes = [
  {
    path: '',
    canActivate: [validSlugGuard],
    loadComponent: () =>
      import('./pages/vehicle-detail/vehicle-detail.page').then((m) => m.VehicleDetailPage),
  },
];
