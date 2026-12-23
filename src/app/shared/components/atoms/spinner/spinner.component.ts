import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'cc-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-spinner-wrap" role="status" aria-live="polite">
      <span class="cc-spinner" aria-hidden="true"></span>
      <span>{{ label() }}</span>
    </div>
  `,
  styles: `
    .cc-spinner-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 2.5rem 1rem;
      color: var(--cc-text-muted);
      font-size: 0.9375rem;
    }
    .cc-spinner {
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid var(--cc-border);
      border-top-color: var(--cc-primary);
      border-radius: 50%;
      animation: cc-spin 0.7s linear infinite;
    }
    @keyframes cc-spin {
      to { transform: rotate(360deg); }
    }
  `,
})
export class SpinnerComponent {
  readonly label = input('Carregando...');
}
