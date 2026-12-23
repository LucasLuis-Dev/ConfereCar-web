import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'cc-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="cc-stat">
      <span class="cc-stat__label">{{ label() }}</span>
      <strong class="cc-stat__value">{{ value() }}</strong>
      @if (hint()) {
        <span class="cc-stat__hint">{{ hint() }}</span>
      }
    </article>
  `,
  styles: `
    .cc-stat {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius);
      padding: 1rem 1.125rem;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .cc-stat__label {
      font-size: 0.8125rem;
      color: var(--cc-text-muted);
    }
    .cc-stat__value {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--cc-text);
    }
    .cc-stat__hint {
      font-size: 0.75rem;
      color: var(--cc-text-muted);
    }
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input<string | null>(null);
}
