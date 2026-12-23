import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import { ApiError } from '../../../core/models/api-error.model';
import { StorageService } from '../../../core/services/storage.service';
import { formatChecklistCategoryLabel } from '../../../core/utils/formatters.util';
import { ChecklistCategory } from '../../../shared/models/vehicle-enums.model';
import { ChecklistGroup, ChecklistItem, VehicleChecklist } from '../models/checklist.model';
import { ChecklistApiService } from '../services/checklist-api.service';

const STORAGE_PREFIX = 'conferecar:checklist:';

@Injectable()
export class ChecklistFacade {
  private readonly api = inject(ChecklistApiService);
  private readonly storage = inject(StorageService);

  private currentStorageKey: string | null = null;

  private readonly checklistState = signal<VehicleChecklist | null>(null);
  private readonly checkedIdsState = signal<ReadonlySet<string>>(new Set());
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly checklist = this.checklistState.asReadonly();
  readonly checkedIds = this.checkedIdsState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();

  readonly totalItems = computed(() => this.checklistState()?.items.length ?? 0);

  readonly checkedCount = computed(() => {
    const items = this.checklistState()?.items ?? [];
    const checked = this.checkedIdsState();
    return items.filter((item) => checked.has(item.id)).length;
  });

  readonly progressPercent = computed(() => {
    const total = this.totalItems();
    if (total === 0) {
      return 0;
    }
    return Math.round((this.checkedCount() / total) * 100);
  });

  readonly groups = computed<readonly ChecklistGroup[]>(() => {
    const items = this.checklistState()?.items ?? [];
    const grouped = new Map<ChecklistCategory, ChecklistItem[]>();

    for (const item of items) {
      const list = grouped.get(item.category) ?? [];
      list.push(item);
      grouped.set(item.category, list);
    }

    return Array.from(grouped.entries()).map(([category, groupItems]) => ({
      category,
      label: formatChecklistCategoryLabel(category),
      items: groupItems,
    }));
  });

  load(brandSlug: string, generationSlug: string): void {
    this.currentStorageKey = `${STORAGE_PREFIX}${brandSlug}:${generationSlug}`;
    const saved = this.storage.getJson<string[]>(this.currentStorageKey) ?? [];
    this.checkedIdsState.set(new Set(saved));

    this.loadingState.set(true);
    this.errorState.set(null);

    this.api
      .getChecklist(brandSlug, generationSlug)
      .pipe(
        catchError((err: ApiError) => {
          this.errorState.set(
            err.status === 404
              ? 'Checklist não encontrado para este veículo.'
              : (err.detail ?? 'Não foi possível carregar o checklist.'),
          );
          return of(null);
        }),
        finalize(() => this.loadingState.set(false)),
      )
      .subscribe((data) => this.checklistState.set(data));
  }

  toggleItem(itemId: string): void {
    const next = new Set(this.checkedIdsState());
    if (next.has(itemId)) {
      next.delete(itemId);
    } else {
      next.add(itemId);
    }
    this.checkedIdsState.set(next);
    this.persist(next);
  }

  resetProgress(): void {
    const empty = new Set<string>();
    this.checkedIdsState.set(empty);
    if (this.currentStorageKey) {
      this.storage.remove(this.currentStorageKey);
    }
  }

  private persist(ids: ReadonlySet<string>): void {
    if (this.currentStorageKey) {
      this.storage.setJson(this.currentStorageKey, Array.from(ids));
    }
  }
}
