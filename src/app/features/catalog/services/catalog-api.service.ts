import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PageResult } from '../../../core/models/pagination.model';
import { TtlObservableCache } from '../../../core/utils/http-cache.util';
import { BrandSummary, VehicleCardSummary, VehicleSearchParams } from '../models/catalog.model';

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly brandsCache = new TtlObservableCache<BrandSummary[]>(10 * 60 * 1000, 4);
  private readonly searchCache = new TtlObservableCache<PageResult<VehicleCardSummary>>(5 * 60 * 1000, 60);

  getBrands(): Observable<BrandSummary[]> {
    return this.brandsCache.getOrSet(
      'active-brands',
      () => this.http.get<BrandSummary[]>('/api/v1/brands'),
      this.isBrowser,
    );
  }

  searchVehicles(criteria: VehicleSearchParams): Observable<PageResult<VehicleCardSummary>> {
    let params = new HttpParams();
    const entries: Array<[string, string | number | undefined]> = [
      ['q', criteria.q],
      ['brandSlug', criteria.brandSlug],
      ['minPrice', criteria.minPrice],
      ['maxPrice', criteria.maxPrice],
      ['transmission', criteria.transmission],
      ['maintenanceTier', criteria.maintenanceTier],
      ['usageProfile', criteria.usageProfile],
      ['sort', criteria.sort],
      ['page', criteria.page],
      ['size', criteria.size],
    ];

    for (const [key, value] of entries) {
      if (value !== undefined && value !== '') {
        params = params.set(key, String(value));
      }
    }

    return this.searchCache.getOrSet(
      params.toString(),
      () => this.http.get<PageResult<VehicleCardSummary>>('/api/v1/vehicles', { params }),
      this.isBrowser,
    );
  }
}
