import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PageResult } from '../../../core/models/pagination.model';
import { BrandSummary, VehicleCardSummary, VehicleSearchParams } from '../models/catalog.model';

@Injectable({ providedIn: 'root' })
export class CatalogApiService {
  private readonly http = inject(HttpClient);

  getBrands(): Observable<BrandSummary[]> {
    return this.http.get<BrandSummary[]>('/api/v1/brands');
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

    return this.http.get<PageResult<VehicleCardSummary>>('/api/v1/vehicles', { params });
  }
}
