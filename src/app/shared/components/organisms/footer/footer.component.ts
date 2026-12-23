import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'cc-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="cc-footer">
      <div class="cc-container cc-footer__inner">
        <p class="cc-footer__brand">
          <strong>ConfereCar</strong> — Inteligência prática para comprar carros usados no Brasil.
        </p>
        <p class="cc-footer__note">
          Preços de peças e Tabela FIPE são referências informativas atualizadas periodicamente.
        </p>
      </div>
    </footer>
  `,
  styles: `
    .cc-footer {
      border-top: 1px solid var(--cc-border);
      background: var(--cc-surface);
      padding: 1.5rem 0;
      margin-top: 3rem;
    }
    .cc-footer__inner {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font-size: 0.875rem;
      color: var(--cc-text-muted);
    }
    .cc-footer__brand,
    .cc-footer__note {
      margin: 0;
    }
    .cc-footer__note {
      font-size: 0.8125rem;
    }
  `,
})
export class FooterComponent {}
