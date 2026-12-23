import { Routes } from '@angular/router';
import { validSlugGuard } from '../../core/guards/valid-slug.guard';

export const CHECKLIST_ROUTES: Routes = [
  {
    path: '',
    canActivate: [validSlugGuard],
    loadComponent: () =>
      import('./pages/pre-purchase-checklist/pre-purchase-checklist.page').then(
        (m) => m.PrePurchaseChecklistPage,
      ),
  },
];
