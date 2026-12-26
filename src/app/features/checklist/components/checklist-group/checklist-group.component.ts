import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { ChecklistGroup, ChecklistItemStatus } from '../../models/checklist.model';

export interface ChecklistStatusChangeEvent {
  readonly itemId: string;
  readonly status: ChecklistItemStatus;
}

@Component({
  selector: 'cc-checklist-group',
  standalone: true,
  imports: [BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checklist-group.component.html',
  styleUrl: './checklist-group.component.scss',
})
export class ChecklistGroupComponent {
  readonly group = input.required<ChecklistGroup>();
  readonly statuses = input.required<ReadonlyMap<string, ChecklistItemStatus>>();
  readonly statusChange = output<ChecklistStatusChangeEvent>();

  protected getStatus(itemId: string): ChecklistItemStatus {
    return this.statuses().get(itemId) ?? 'PENDING';
  }

  protected onRowTap(itemId: string): void {
    const current = this.getStatus(itemId);
    this.statusChange.emit({
      itemId,
      status: current === 'OK' ? 'PENDING' : 'OK',
    });
  }

  protected onActionClick(itemId: string, status: ChecklistItemStatus): void {
    this.statusChange.emit({ itemId, status });
  }
}
