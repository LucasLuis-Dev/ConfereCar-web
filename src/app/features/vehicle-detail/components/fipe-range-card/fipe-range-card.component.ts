import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { FipeReferenceSnapshot } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-fipe-range-card',
  standalone: true,
  imports: [BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-panel-card fipe-card" id="precos">
      <div class="cc-panel-head">
        <span class="cc-panel-icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
            <polyline points="16 7 22 7 22 13" />
          </svg>
        </span>
        <h2>Referência FIPE</h2>
      </div>

      <p class="fipe-card__meta">
        Código: <strong>{{ fipe().fipeCode }}</strong> · Ref.: <strong>{{ fipe().referenceMonth }}</strong>
      </p>

      <strong class="fipe-card__value">{{ fipe().fipePriceBrl | brlCurrency }}</strong>

      <div class="fipe-card__box">
        <span>Faixa recomendada à vista</span>
        <strong>
          {{ fipe().recommendedCashMinBrl | brlCurrency }} –
          {{ fipe().recommendedCashMaxBrl | brlCurrency }}
        </strong>
      </div>

      <a
        class="fipe-card__link"
        href="https://veiculos.fipe.org.br/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Consultar FIPE oficial →
      </a>
    </section>
  `,
  styles: `
    .fipe-card {
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .fipe-card__meta {
      margin: 0;
      font-size: 12.5px;
      color: var(--cc-text-muted);
    }
    .fipe-card__meta strong {
      color: var(--cc-text);
      font-weight: 700;
    }
    .fipe-card__value {
      font-family: var(--cc-font-display);
      font-size: 30px;
      font-weight: 800;
      letter-spacing: -0.9px;
      color: #3458bd;
      line-height: 1.1;
    }
    .fipe-card__box {
      background: #eef2ff;
      border-radius: 12px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .fipe-card__box span {
      font-size: 12px;
      font-weight: 600;
      color: #4f648f;
    }
    .fipe-card__box strong {
      font-family: var(--cc-font-display);
      font-size: 15px;
      font-weight: 800;
      color: #1e3a8a;
    }
    .fipe-card__link {
      margin-top: auto;
      font-size: 13px;
      font-weight: 700;
      color: #3458bd;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .fipe-card__link:hover {
      text-decoration: underline;
    }
  `,
})
export class FipeRangeCardComponent {
  readonly fipe = input.required<FipeReferenceSnapshot>();
}
