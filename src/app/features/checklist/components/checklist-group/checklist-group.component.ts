import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { ChecklistGroup } from '../../models/checklist.model';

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
  readonly checkedIds = input.required<ReadonlySet<string>>();
  readonly itemToggle = output<string>();
}
