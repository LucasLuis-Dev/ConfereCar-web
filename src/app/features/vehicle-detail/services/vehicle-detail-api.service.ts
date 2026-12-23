import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { VehicleDetail } from '../models/vehicle-detail.model';

@Injectable({ providedIn: 'root' })
export class VehicleDetailApiService {
  private readonly http = inject(HttpClient);

  getDetail(brandSlug: string, generationSlug: string): Observable<VehicleDetail> {
    return this.http.get<VehicleDetail>(`/api/v1/vehicles/${brandSlug}/${generationSlug}`);
  }
}
