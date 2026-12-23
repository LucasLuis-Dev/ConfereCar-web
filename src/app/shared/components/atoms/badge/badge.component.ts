import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'cc-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="cc-badge" [class]="'cc-badge--' + tone()"><ng-content /></span>`,
  styles: `
    .cc-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 99px;
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.25;
      white-space: nowrap;
    }
    .cc-badge--neutral {
      background: #eef2f6;
      color: #526678;
    }
    .cc-badge--primary {
      background: var(--cc-blue-soft);
      color: var(--cc-blue);
    }
    .cc-badge--success {
      background: var(--cc-primary-soft);
      color: var(--cc-primary);
    }
    .cc-badge--warning {
      background: var(--cc-amber-soft);
      color: var(--cc-amber);
    }
    .cc-badge--danger {
      background: var(--cc-danger-soft);
      color: var(--cc-danger);
    }
  `,
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
}
