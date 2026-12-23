import { describe, expect, it } from 'vitest';
import { BrlCurrencyPipe } from './brl-currency.pipe';

describe('BrlCurrencyPipe', () => {
  const pipe = new BrlCurrencyPipe();

  it('formats numeric values as BRL currency', () => {
    const formatted = pipe.transform(28950);
    expect(formatted).toContain('R$');
    expect(formatted).toContain('28.950,00');
  });

  it('returns placeholder for null or undefined', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});
