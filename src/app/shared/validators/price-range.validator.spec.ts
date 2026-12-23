import { FormControl, FormGroup } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { priceRangeValidator } from './price-range.validator';

describe('priceRangeValidator', () => {
  it('allows valid price ranges', () => {
    const group = new FormGroup(
      { minPrice: new FormControl(25000), maxPrice: new FormControl(70000) },
      { validators: [priceRangeValidator] },
    );
    expect(group.errors).toBeNull();
  });

  it('flags when minPrice exceeds maxPrice', () => {
    const group = new FormGroup(
      { minPrice: new FormControl(60000), maxPrice: new FormControl(30000) },
      { validators: [priceRangeValidator] },
    );
    expect(group.errors).toEqual({ invalidPriceRange: true });
  });
});
