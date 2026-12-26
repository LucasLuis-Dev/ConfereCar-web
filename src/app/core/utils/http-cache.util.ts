import { Observable, catchError, shareReplay, throwError } from 'rxjs';

interface CacheEntry<T> {
  readonly expiresAt: number;
  readonly observable: Observable<T>;
}

export class TtlObservableCache<T> {
  private readonly entries = new Map<string, CacheEntry<T>>();

  constructor(
    private readonly ttlMs = 5 * 60 * 1000,
    private readonly maxEntries = 120,
  ) {}

  getOrSet(key: string, factory: () => Observable<T>, enabled = true): Observable<T> {
    if (!enabled) {
      return factory();
    }

    const now = Date.now();
    const existing = this.entries.get(key);
    if (existing && now < existing.expiresAt) {
      return existing.observable;
    }

    if (existing) {
      this.entries.delete(key);
    }

    const shared$ = factory().pipe(
      catchError((error) => {
        this.entries.delete(key);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

    this.entries.set(key, {
      expiresAt: now + this.ttlMs,
      observable: shared$,
    });

    while (this.entries.size > this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey === undefined) {
        break;
      }
      this.entries.delete(oldestKey);
    }

    return shared$;
  }

  clear(): void {
    this.entries.clear();
  }
}
