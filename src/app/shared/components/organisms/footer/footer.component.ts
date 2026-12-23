import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'cc-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="cc-footer">
      <div class="cc-container cc-footer__inner">
        <p class="cc-footer__brand">
          <strong>Confere<span class="accent">Car</span></strong> · informação prática antes da compra de usados no Brasil.
        </p>
        <p class="cc-footer__note">
          Preços de peças e Tabela FIPE são referências informativas atualizadas periodicamente. Não substituem inspeção mecânica presencial.
        </p>
      </div>
    </footer>
  `,
  styles: `
    .cc-footer {
      border-top: 1px solid var(--cc-border);
      background: var(--cc-surface);
      padding: 22px 0;
      margin-top: 48px;
    }
    .cc-footer__inner {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 13px;
      color: var(--cc-text-muted);
    }
    .cc-footer__brand,
    .cc-footer__note {
      margin: 0;
    }
    .accent {
      color: var(--cc-primary);
    }
    .cc-footer__note {
      font-size: 12px;
    }
  `,
})
export class FooterComponent {}
