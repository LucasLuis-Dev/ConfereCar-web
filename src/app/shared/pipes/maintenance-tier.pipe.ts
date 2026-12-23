import { Pipe, PipeTransform } from '@angular/core';
import { formatMaintenanceTierLabel } from '../../core/utils/formatters.util';
import { MaintenanceTier } from '../models/vehicle-enums.model';

@Pipe({ name: 'maintenanceTier', standalone: true })
export class MaintenanceTierPipe implements PipeTransform {
  transform(value: MaintenanceTier | null | undefined): string {
    if (!value) {
      return '—';
    }
    return formatMaintenanceTierLabel(value);
  }
}
