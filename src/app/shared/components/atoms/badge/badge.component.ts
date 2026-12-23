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
      gap: 0.25rem;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 600;
      line-height: 1.3;
      white-space: nowrap;
    }
    .cc-badge--neutral { background: var(--cc-surface-muted); color: var(--cc-text-muted); }
    .cc-badge--primary { background: var(--cc-primary-soft); color: var(--cc-primary-hover); }
    .cc-badge--success { background: var(--cc-success-soft); color: var(--cc-success); }
    .cc-badge--warning { background: var(--cc-warning-soft); color: var(--cc-warning); }
    .cc-badge--danger { background: var(--cc-danger-soft); color: var(--cc-danger); }
  `,
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
}
