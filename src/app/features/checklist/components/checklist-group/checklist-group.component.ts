import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { ChecklistGroup } from '../../models/checklist.model';

@Component({
  selector: 'cc-checklist-group',
  standalone: true,
  imports: [BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="checkpanel">
      <h2 class="checkpanel__title">{{ group().label }}</h2>
      <ul class="checklist">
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
                  <strong class="check-item__title">{{ item.title }}</strong>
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
    .checkpanel {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 16px;
      padding: 22px;
    }
    .checkpanel__title {
      margin: 0 0 14px;
      font-size: 16px;
      font-weight: 800;
      color: var(--cc-text);
    }
    .checklist {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px 22px;
    }
    .check-item {
      border-bottom: 1px solid var(--cc-divider);
      padding-bottom: 10px;
    }
    .check-item__label {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      cursor: pointer;
    }
    .check-item__label input[type='checkbox'] {
      width: 18px;
      height: 18px;
      margin-top: 2px;
      accent-color: var(--cc-primary);
      flex-shrink: 0;
      cursor: pointer;
    }
    .check-item__content {
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex: 1;
    }
    .check-item__head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      flex-wrap: wrap;
    }
    .check-item__title {
      font-size: 13.5px;
      color: var(--cc-text);
      transition: color 0.15s ease;
    }
    .check-item__desc {
      font-size: 12.5px;
      color: var(--cc-text-muted);
    }
    .check-item.is-checked .check-item__title,
    .check-item.is-checked .check-item__desc {
      color: #758395;
      text-decoration: line-through;
    }
    @media (max-width: 650px) {
      .checklist {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ChecklistGroupComponent {
  readonly group = input.required<ChecklistGroup>();
  readonly checkedIds = input.required<ReadonlySet<string>>();
  readonly itemToggle = output<string>();
}
