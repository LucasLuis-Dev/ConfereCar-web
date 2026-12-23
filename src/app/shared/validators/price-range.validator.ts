import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const priceRangeValidator: ValidatorFn = (
  group: AbstractControl,
): ValidationErrors | null => {
  const minRaw = group.get('minPrice')?.value;
  const maxRaw = group.get('maxPrice')?.value;

  if (minRaw === null || minRaw === '' || minRaw === undefined) {
    return null;
  }
  if (maxRaw === null || maxRaw === '' || maxRaw === undefined) {
    return null;
  }

  const minPrice = Number(minRaw);
  const maxPrice = Number(maxRaw);

  if (Number.isNaN(minPrice) || Number.isNaN(maxPrice)) {
    return null;
  }

  return minPrice > maxPrice ? { invalidPriceRange: true } : null;
};
