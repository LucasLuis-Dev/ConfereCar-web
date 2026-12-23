import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { ChecklistGroup } from '../../models/checklist.model';

@Component({
  selector: 'cc-checklist-group',
  standalone: true,
  imports: [BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-card group">
      <h2 class="group__title">{{ group().label }}</h2>
      <ul class="group__list">
        @for (item of group().items; track item.id) {
          <li class="check-item" [class.is-checked]="checkedIds().has(item.id)">
            <label class="check-item__label">
              <input
                type="checkbox"
                [checked]="checkedIds().has(item.id)"
                (change)="itemToggle.emit(item.id)"
              />
              <span class="check-item__content">
                <span class="check-item__head">
                  <strong>{{ item.title }}</strong>
                  @if (item.priority === 'ESSENTIAL') {
                    <cc-badge tone="danger">Essencial</cc-badge>
                  } @else {
                    <cc-badge tone="neutral">Recomendado</cc-badge>
                  }
                </span>
                <span class="check-item__desc">{{ item.inspectionInstruction }}</span>
              </span>
            </label>
          </li>
        }
      </ul>
    </section>
  `,
  styles: `
    .group__title { margin: 0 0 0.875rem; font-size: 1.0625rem; }
    .group__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.625rem;
    }
    .check-item {
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius-sm);
      background: var(--cc-surface);
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .check-item.is-checked {
      background: var(--cc-success-soft);
      border-color: #86efac;
    }
    .check-item__label {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.9rem;
      cursor: pointer;
    }
    .check-item__label input[type='checkbox'] {
      width: 1.25rem;
      height: 1.25rem;
      margin-top: 0.125rem;
      accent-color: var(--cc-success);
      flex-shrink: 0;
    }
    .check-item__content {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      flex: 1;
    }
    .check-item__head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .check-item__desc { font-size: 0.875rem; color: var(--cc-text-muted); }
  `,
})
export class ChecklistGroupComponent {
  readonly group = input.required<ChecklistGroup>();
  readonly checkedIds = input.required<ReadonlySet<string>>();
  readonly itemToggle = output<string>();
}
