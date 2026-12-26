import { firstValueFrom, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { TtlObservableCache } from './http-cache.util';

describe('TtlObservableCache', () => {
  it('caches observables within TTL and shares the result', async () => {
    const cache = new TtlObservableCache<string>(10_000, 10);
    const factory = vi.fn().mockReturnValue(of('corolla'));

    const first = await firstValueFrom(cache.getOrSet('k1', factory, true));
    const second = await firstValueFrom(cache.getOrSet('k1', factory, true));

    expect(first).toBe('corolla');
    expect(second).toBe('corolla');
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('refetches after TTL expires', async () => {
    vi.useFakeTimers();
    try {
      const cache = new TtlObservableCache<number>(1_000, 10);
      let seq = 0;
      const factory = vi.fn(() => of(++seq));

      const first = await firstValueFrom(cache.getOrSet('k', factory, true));
      vi.advanceTimersByTime(1_500);
      const second = await firstValueFrom(cache.getOrSet('k', factory, true));

      expect(first).toBe(1);
      expect(second).toBe(2);
      expect(factory).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('evicts failed entries so errors are not cached', async () => {
    const cache = new TtlObservableCache<string>(10_000, 10);
    const factory = vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('network')))
      .mockReturnValueOnce(of('recovered'));

    await expect(firstValueFrom(cache.getOrSet('err', factory, true))).rejects.toThrow('network');
    const recovered = await firstValueFrom(cache.getOrSet('err', factory, true));

    expect(recovered).toBe('recovered');
    expect(factory).toHaveBeenCalledTimes(2);
  });

  it('bypasses cache when disabled (SSR)', async () => {
    const cache = new TtlObservableCache<string>(10_000, 10);
    const factory = vi.fn().mockReturnValue(of('ssr'));

    await firstValueFrom(cache.getOrSet('ssr-key', factory, false));
    await firstValueFrom(cache.getOrSet('ssr-key', factory, false));

    expect(factory).toHaveBeenCalledTimes(2);
  });
});
