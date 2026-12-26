import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import { ApiError } from '../../../core/models/api-error.model';
import { StorageService } from '../../../core/services/storage.service';
import { formatChecklistCategoryLabel } from '../../../core/utils/formatters.util';
import { ChecklistCategory } from '../../../shared/models/vehicle-enums.model';
import {
  ChecklistGroup,
  ChecklistItem,
  ChecklistItemStatus,
  VehicleChecklist,
} from '../models/checklist.model';
import { ChecklistApiService } from '../services/checklist-api.service';

const STORAGE_PREFIX = 'conferecar:checklist:';

@Injectable()
export class ChecklistFacade {
  private readonly api = inject(ChecklistApiService);
  private readonly storage = inject(StorageService);

  private currentStorageKey: string | null = null;

  private readonly checklistState = signal<VehicleChecklist | null>(null);
  private readonly statusesState = signal<ReadonlyMap<string, ChecklistItemStatus>>(new Map());
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly checklist = this.checklistState.asReadonly();
  readonly statuses = this.statusesState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();

  readonly checkedIds = computed<ReadonlySet<string>>(() => {
    const ids = new Set<string>();
    for (const [id, status] of this.statusesState().entries()) {
      if (status === 'OK' || status === 'ISSUE') {
        ids.add(id);
      }
    }
    return ids;
  });

  readonly totalItems = computed(() => this.checklistState()?.items.length ?? 0);

  readonly okCount = computed(() => {
    const items = this.checklistState()?.items ?? [];
    const map = this.statusesState();
    return items.filter((item) => map.get(item.id) === 'OK').length;
  });

  readonly issueCount = computed(() => {
    const items = this.checklistState()?.items ?? [];
    const map = this.statusesState();
    return items.filter((item) => map.get(item.id) === 'ISSUE').length;
  });

  readonly checkedCount = computed(() => this.okCount() + this.issueCount());

  readonly progressPercent = computed(() => {
    const total = this.totalItems();
    if (total === 0) {
      return 0;
    }
    return Math.round((this.checkedCount() / total) * 100);
  });

  readonly okPercent = computed(() => {
    const total = this.totalItems();
    if (total === 0) {
      return 0;
    }
    return Math.round((this.okCount() / total) * 100);
  });

  readonly issuePercent = computed(() => {
    const total = this.totalItems();
    if (total === 0) {
      return 0;
    }
    return Math.round((this.issueCount() / total) * 100);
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
    const raw = this.storage.getJson<string[] | Record<string, ChecklistItemStatus>>(
      this.currentStorageKey,
    );
    const hydrated = new Map<string, ChecklistItemStatus>();
    if (Array.isArray(raw)) {
      for (const id of raw) {
        if (typeof id === 'string') {
          hydrated.set(id, 'OK');
        }
      }
    } else if (raw && typeof raw === 'object') {
      for (const [id, status] of Object.entries(raw)) {
        if (status === 'OK' || status === 'ISSUE') {
          hydrated.set(id, status);
        }
      }
    }
    this.statusesState.set(hydrated);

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

  setItemStatus(itemId: string, status: ChecklistItemStatus): void {
    const next = new Map(this.statusesState());
    const current = next.get(itemId) ?? 'PENDING';
    if (current === status || status === 'PENDING') {
      next.delete(itemId);
    } else {
      next.set(itemId, status);
    }
    this.statusesState.set(next);
    this.persist(next);
  }

  toggleItem(itemId: string): void {
    const current = this.statusesState().get(itemId) ?? 'PENDING';
    this.setItemStatus(itemId, current === 'OK' ? 'PENDING' : 'OK');
  }

  resetProgress(): void {
    this.statusesState.set(new Map());
    if (this.currentStorageKey) {
      this.storage.remove(this.currentStorageKey);
    }
  }

  private persist(map: ReadonlyMap<string, ChecklistItemStatus>): void {
    if (this.currentStorageKey) {
      const record: Record<string, ChecklistItemStatus> = {};
      for (const [id, status] of map.entries()) {
        if (status === 'OK' || status === 'ISSUE') {
          record[id] = status;
        }
      }
      this.storage.setJson(this.currentStorageKey, record);
    }
  }
}
