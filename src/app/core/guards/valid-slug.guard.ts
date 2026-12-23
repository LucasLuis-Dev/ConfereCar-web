import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const validSlugGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const brandSlug = route.paramMap.get('brandSlug');
  const generationSlug = route.paramMap.get('generationSlug');

  if (
    brandSlug &&
    generationSlug &&
    SLUG_PATTERN.test(brandSlug) &&
    SLUG_PATTERN.test(generationSlug)
  ) {
    return true;
  }

  return router.createUrlTree(['/']);
};
