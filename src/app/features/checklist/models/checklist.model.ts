import { ChecklistCategory, ChecklistPriority } from '../../../shared/models/vehicle-enums.model';

export type ChecklistItemStatus = 'PENDING' | 'OK' | 'ISSUE';

export interface ChecklistItem {
  readonly id: string;
  readonly category: ChecklistCategory;
  readonly title: string;
  readonly inspectionInstruction: string;
  readonly priority: ChecklistPriority;
  readonly displayOrder: number;
}

export interface VehicleChecklist {
  readonly brandSlug: string;
  readonly generationSlug: string;
  readonly displayName: string;
  readonly items: readonly ChecklistItem[];
}

export interface ChecklistGroup {
  readonly category: ChecklistCategory;
  readonly label: string;
  readonly items: readonly ChecklistItem[];
}
