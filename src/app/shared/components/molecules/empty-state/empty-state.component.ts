import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'cc-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-empty cc-card">
      <h2 class="cc-empty__title">{{ title() }}</h2>
      <p class="cc-empty__desc">{{ description() }}</p>
      <ng-content />
    </section>
  `,
  styles: `
    .cc-empty {
      text-align: center;
      padding: 2.5rem 1.5rem;
    }
    .cc-empty__title {
      margin: 0 0 0.5rem;
      font-size: 1.125rem;
    }
    .cc-empty__desc {
      margin: 0 auto 1rem;
      max-width: 46ch;
      color: var(--cc-text-muted);
      font-size: 0.9375rem;
    }
  `,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
}
