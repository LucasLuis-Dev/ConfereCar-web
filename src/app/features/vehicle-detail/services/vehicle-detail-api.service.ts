import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TtlObservableCache } from '../../../core/utils/http-cache.util';
import { VehicleDetail } from '../models/vehicle-detail.model';

@Injectable({ providedIn: 'root' })
export class VehicleDetailApiService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly detailCache = new TtlObservableCache<VehicleDetail>(5 * 60 * 1000, 120);

  getDetail(brandSlug: string, generationSlug: string): Observable<VehicleDetail> {
    const key = `${brandSlug}/${generationSlug}`;
    return this.detailCache.getOrSet(
      key,
      () => this.http.get<VehicleDetail>(`/api/v1/vehicles/${brandSlug}/${generationSlug}`),
      this.isBrowser,
    );
  }
}
