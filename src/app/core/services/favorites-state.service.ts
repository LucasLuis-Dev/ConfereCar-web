import { Injectable, computed, inject, signal } from '@angular/core';
import { VehicleCardSummary } from '../../features/catalog/models/catalog.model';
import { vehicleKey } from '../../features/compare/models/compare.model';
import { StorageService } from './storage.service';

const STORAGE_KEY = 'conferecar:favorites:v1';
const MAX_FAVORITES = 50;

@Injectable({ providedIn: 'root' })
export class FavoritesStateService {
  private readonly storage = inject(StorageService);

  private readonly itemsSignal = signal<readonly VehicleCardSummary[]>(this.loadInitialItems());
  readonly items = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().length);
  readonly favoriteKeys = computed(
    () =>
      new Set(
        this.itemsSignal().map((item) => vehicleKey(item.brandSlug, item.generationSlug)),
      ),
  );

  isFavorite(brandSlug: string, generationSlug: string): boolean {
    return this.favoriteKeys().has(vehicleKey(brandSlug, generationSlug));
  }

  toggle(vehicle: VehicleCardSummary): boolean {
    const key = vehicleKey(vehicle.brandSlug, vehicle.generationSlug);
    if (this.favoriteKeys().has(key)) {
      this.remove(vehicle.brandSlug, vehicle.generationSlug);
      return false;
    }

    const next = [vehicle, ...this.itemsSignal()].slice(0, MAX_FAVORITES);
    this.commit(next);
    return true;
  }

  remove(brandSlug: string, generationSlug: string): void {
    const key = vehicleKey(brandSlug, generationSlug);
    const next = this.itemsSignal().filter(
      (item) => vehicleKey(item.brandSlug, item.generationSlug) !== key,
    );
    this.commit(next);
  }

  clear(): void {
    this.itemsSignal.set([]);
    this.storage.remove(STORAGE_KEY);
  }

  private commit(next: readonly VehicleCardSummary[]): void {
    this.itemsSignal.set(next);
    if (next.length === 0) {
      this.storage.remove(STORAGE_KEY);
    } else {
      this.storage.setJson(STORAGE_KEY, next);
    }
  }

  private loadInitialItems(): VehicleCardSummary[] {
    const stored = this.storage.getJson<VehicleCardSummary[]>(STORAGE_KEY);
    if (!Array.isArray(stored)) {
      return [];
    }

    const seen = new Set<string>();
    const valid: VehicleCardSummary[] = [];

    for (const item of stored) {
      if (
        !item ||
        typeof item.brandSlug !== 'string' ||
        typeof item.generationSlug !== 'string' ||
        typeof item.id !== 'string'
      ) {
        continue;
      }
      const key = vehicleKey(item.brandSlug, item.generationSlug);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      valid.push(item);
      if (valid.length >= MAX_FAVORITES) {
        break;
      }
    }

    return valid;
  }
}
