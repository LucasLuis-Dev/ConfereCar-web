import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TtlObservableCache } from '../../../core/utils/http-cache.util';
import { VehicleChecklist } from '../models/checklist.model';

@Injectable({ providedIn: 'root' })
export class ChecklistApiService {
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly checklistCache = new TtlObservableCache<VehicleChecklist>(10 * 60 * 1000, 120);

  getChecklist(brandSlug: string, generationSlug: string): Observable<VehicleChecklist> {
    const key = `${brandSlug}/${generationSlug}`;
    return this.checklistCache.getOrSet(
      key,
      () =>
        this.http.get<VehicleChecklist>(
          `/api/v1/vehicles/${brandSlug}/${generationSlug}/checklist`,
        ),
      this.isBrowser,
    );
  }
}
