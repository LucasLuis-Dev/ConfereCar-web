import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { VehicleChecklist } from '../models/checklist.model';

@Injectable({ providedIn: 'root' })
export class ChecklistApiService {
  private readonly http = inject(HttpClient);

  getChecklist(brandSlug: string, generationSlug: string): Observable<VehicleChecklist> {
    return this.http.get<VehicleChecklist>(
      `/api/v1/vehicles/${brandSlug}/${generationSlug}/checklist`,
    );
  }
}
