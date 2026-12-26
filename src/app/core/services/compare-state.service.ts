import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import {
  CompareVehicleRef,
  MAX_COMPARE_VEHICLES,
  serializeCompareParam,
  vehicleKey,
} from '../../features/compare/models/compare.model';
import { VehicleDetail } from '../../features/vehicle-detail/models/vehicle-detail.model';
import { StorageService } from './storage.service';

const STORAGE_KEY = 'conferecar:compare:v1';

@Injectable({ providedIn: 'root' })
export class CompareStateService {
  private readonly storage = inject(StorageService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private noticeTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly itemsSignal = signal<readonly CompareVehicleRef[]>(this.loadInitialItems());
  readonly items = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().length);
  readonly isFull = computed(() => this.itemsSignal().length >= MAX_COMPARE_VEHICLES);
  readonly selectedKeys = computed(
    () => new Set(this.itemsSignal().map((item) => vehicleKey(item.brandSlug, item.generationSlug))),
  );
  readonly limitNotice = signal<string | null>(null);

  isSelected(brandSlug: string, generationSlug: string): boolean {
    return this.selectedKeys().has(vehicleKey(brandSlug, generationSlug));
  }

  add(ref: CompareVehicleRef): boolean {
    const current = this.itemsSignal();
    const key = vehicleKey(ref.brandSlug, ref.generationSlug);
    const existingIndex = current.findIndex(
      (item) => vehicleKey(item.brandSlug, item.generationSlug) === key,
    );

    if (existingIndex >= 0) {
      const merged = { ...current[existingIndex], ...ref };
      const next = current.map((item, idx) => (idx === existingIndex ? merged : item));
      this.commit(next);
      return true;
    }

    if (current.length >= MAX_COMPARE_VEHICLES) {
      this.showLimitNotice(`Você pode comparar até ${MAX_COMPARE_VEHICLES} carros por vez.`);
      return false;
    }

    this.clearLimitNotice();
    this.commit([...current, ref]);
    return true;
  }

  toggle(ref: CompareVehicleRef): boolean {
    if (this.isSelected(ref.brandSlug, ref.generationSlug)) {
      this.remove(ref.brandSlug, ref.generationSlug);
      return false;
    }
    return this.add(ref);
  }

  replaceAt(index: number, ref: CompareVehicleRef): void {
    const current = this.itemsSignal();
    const targetKey = vehicleKey(ref.brandSlug, ref.generationSlug);

    if (index < 0 || index >= MAX_COMPARE_VEHICLES) {
      return;
    }

    const filteredOtherDup = current.some(
      (item, idx) => idx !== index && vehicleKey(item.brandSlug, item.generationSlug) === targetKey,
    );
    if (filteredOtherDup) {
      return;
    }

    const next = [...current];
    if (index < next.length) {
      next[index] = ref;
    } else {
      next.push(ref);
    }

    this.clearLimitNotice();
    this.commit(next.slice(0, MAX_COMPARE_VEHICLES));
  }

  remove(brandSlug: string, generationSlug: string): void {
    const key = vehicleKey(brandSlug, generationSlug);
    const next = this.itemsSignal().filter(
      (item) => vehicleKey(item.brandSlug, item.generationSlug) !== key,
    );
    this.clearLimitNotice();
    this.commit(next);
  }

  setAll(refs: readonly CompareVehicleRef[]): void {
    const seen = new Set<string>();
    const normalized: CompareVehicleRef[] = [];

    for (const ref of refs) {
      const key = vehicleKey(ref.brandSlug, ref.generationSlug);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      normalized.push(ref);
      if (normalized.length >= MAX_COMPARE_VEHICLES) {
        break;
      }
    }

    this.clearLimitNotice();
    this.commit(normalized);
  }

  hydrateMetadata(detail: VehicleDetail): void {
    const key = vehicleKey(detail.summary.brandSlug, detail.summary.generationSlug);
    const current = this.itemsSignal();
    const idx = current.findIndex(
      (item) => vehicleKey(item.brandSlug, item.generationSlug) === key,
    );
    if (idx < 0) {
      return;
    }

    const existing = current[idx];
    const nextItem: CompareVehicleRef = {
      brandSlug: detail.summary.brandSlug,
      generationSlug: detail.summary.generationSlug,
      brandName: detail.summary.brandName,
      modelName: detail.summary.modelName,
      displayName: detail.summary.displayName,
      thumbnailUrl: detail.summary.thumbnailUrl,
      fipePriceBrl: detail.fipeReference?.fipePriceBrl ?? detail.summary.fipePriceBrl,
    };

    if (
      existing.brandName === nextItem.brandName &&
      existing.modelName === nextItem.modelName &&
      existing.displayName === nextItem.displayName &&
      existing.thumbnailUrl === nextItem.thumbnailUrl &&
      existing.fipePriceBrl === nextItem.fipePriceBrl
    ) {
      return;
    }

    const next = current.map((item, i) => (i === idx ? nextItem : item));
    this.commit(next);
  }

  clear(): void {
    this.clearLimitNotice();
    this.itemsSignal.set([]);
    this.storage.remove(STORAGE_KEY);
  }

  getQueryParam(): string {
    return serializeCompareParam(this.itemsSignal());
  }

  private commit(next: readonly CompareVehicleRef[]): void {
    this.itemsSignal.set(next);
    if (next.length === 0) {
      this.storage.remove(STORAGE_KEY);
    } else {
      this.storage.setJson(STORAGE_KEY, next);
    }
  }

  private loadInitialItems(): CompareVehicleRef[] {
    const stored = this.storage.getJson<CompareVehicleRef[]>(STORAGE_KEY);
    if (!Array.isArray(stored)) {
      return [];
    }

    const seen = new Set<string>();
    const valid: CompareVehicleRef[] = [];

    for (const item of stored) {
      if (!item || typeof item.brandSlug !== 'string' || typeof item.generationSlug !== 'string') {
        continue;
      }
      const key = vehicleKey(item.brandSlug, item.generationSlug);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      valid.push({
        brandSlug: item.brandSlug,
        generationSlug: item.generationSlug,
        brandName: item.brandName,
        modelName: item.modelName,
        displayName: item.displayName,
        thumbnailUrl: item.thumbnailUrl,
        fipePriceBrl: item.fipePriceBrl,
      });
      if (valid.length >= MAX_COMPARE_VEHICLES) {
        break;
      }
    }

    return valid;
  }

  private showLimitNotice(message: string): void {
    this.limitNotice.set(message);
    if (this.noticeTimer) {
      clearTimeout(this.noticeTimer);
      this.noticeTimer = null;
    }
    if (this.isBrowser) {
      this.noticeTimer = setTimeout(() => {
        this.limitNotice.set(null);
        this.noticeTimer = null;
      }, 3500);
    }
  }

  private clearLimitNotice(): void {
    if (this.noticeTimer) {
      clearTimeout(this.noticeTimer);
      this.noticeTimer = null;
    }
    this.limitNotice.set(null);
  }
}
