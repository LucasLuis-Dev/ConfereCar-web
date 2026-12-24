import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import { ApiError } from '../../../core/models/api-error.model';
import { BrandSummary, VehicleCardSummary, VehicleSearchParams } from '../models/catalog.model';
import { CatalogApiService } from '../services/catalog-api.service';

const DEFAULT_CRITERIA: VehicleSearchParams = {
  sort: 'POPULARITY_DESC',
  page: 0,
  size: 12,
};

@Injectable()
export class CatalogFacade {
  private readonly api = inject(CatalogApiService);

  private readonly brandsState = signal<readonly BrandSummary[]>([]);
  private readonly vehiclesState = signal<readonly VehicleCardSummary[]>([]);
  private readonly totalElementsState = signal(0);
  private readonly totalPagesState = signal(0);
  private readonly criteriaState = signal<VehicleSearchParams>(DEFAULT_CRITERIA);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly brands = this.brandsState.asReadonly();
  readonly vehicles = this.vehiclesState.asReadonly();
  readonly totalElements = this.totalElementsState.asReadonly();
  readonly totalPages = this.totalPagesState.asReadonly();
  readonly currentPage = computed(() => this.criteriaState().page ?? 0);
  readonly pageSize = computed(() => this.criteriaState().size ?? 12);
  readonly criteria = this.criteriaState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly isEmpty = computed(() => !this.loadingState() && !this.errorState() && this.vehiclesState().length === 0);

  loadInitial(): void {
    this.api
      .getBrands()
      .pipe(catchError(() => of([] as BrandSummary[])))
      .subscribe((brands) => this.brandsState.set(brands));

    this.fetchVehicles(this.criteriaState());
  }

  applyFilters(filters: Partial<VehicleSearchParams>): void {
    const next: VehicleSearchParams = {
      ...DEFAULT_CRITERIA,
      ...filters,
      page: 0,
    };
    this.criteriaState.set(next);
    this.fetchVehicles(next);
  }

  resetFilters(): void {
    this.criteriaState.set(DEFAULT_CRITERIA);
    this.fetchVehicles(DEFAULT_CRITERIA);
  }

  goToPage(page: number): void {
    const next: VehicleSearchParams = { ...this.criteriaState(), page };
    this.criteriaState.set(next);
    this.fetchVehicles(next);
  }

  private fetchVehicles(params: VehicleSearchParams): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.api
      .searchVehicles(params)
      .pipe(
        catchError((err: ApiError) => {
          this.errorState.set(err.detail ?? 'Não foi possível carregar o catálogo.');
          return of(null);
        }),
        finalize(() => this.loadingState.set(false)),
      )
      .subscribe((result) => {
        if (!result) {
          this.vehiclesState.set([]);
          this.totalElementsState.set(0);
          this.totalPagesState.set(0);
          return;
        }
        this.vehiclesState.set(result.content);
        this.totalElementsState.set(result.totalElements);
        this.totalPagesState.set(result.totalPages);
      });
  }
}
