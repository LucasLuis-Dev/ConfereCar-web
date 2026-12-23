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
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .cc-stat__label {
      font-size: 12px;
      font-weight: 600;
      color: var(--cc-text-muted);
    }
    .cc-stat__value {
      font-family: var(--cc-font-display);
      font-size: 20px;
      font-weight: 800;
      color: var(--cc-text);
    }
    .cc-stat__hint {
      font-size: 11.5px;
      color: var(--cc-text-muted);
    }
  `,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input<string | null>(null);
}
