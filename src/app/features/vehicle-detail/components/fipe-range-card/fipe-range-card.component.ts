import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { FipeReferenceSnapshot } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-fipe-range-card',
  standalone: true,
  imports: [BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-card fipe">
      <h2 class="fipe__title">Preço justo (Tabela FIPE)</h2>
      <p class="fipe__code">Código FIPE {{ fipe().fipeCode }} • Referência {{ fipe().referenceMonth }}</p>

      <div class="fipe__grid">
        <div>
          <span class="fipe__label">Valor FIPE</span>
          <strong class="fipe__value">{{ fipe().fipePriceBrl | brlCurrency }}</strong>
        </div>
        <div class="fipe__range">
          <span class="fipe__label">Faixa recomendada à vista</span>
          <strong class="fipe__value fipe__value--accent">
            {{ fipe().recommendedCashMinBrl | brlCurrency }} – {{ fipe().recommendedCashMaxBrl | brlCurrency }}
          </strong>
        </div>
      </div>
    </section>
  `,
  styles: `
    .fipe__title { margin: 0; font-size: 1.1875rem; }
    .fipe__code { margin: 0.25rem 0 1rem; font-size: 0.8125rem; color: var(--cc-text-muted); }
    .fipe__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1rem;
    }
    .fipe__label { display: block; font-size: 0.8125rem; color: var(--cc-text-muted); }
    .fipe__value { font-size: 1.375rem; }
    .fipe__value--accent { color: var(--cc-success); }
    .fipe__range {
      background: var(--cc-success-soft);
      border-radius: var(--cc-radius-sm);
      padding: 0.75rem 1rem;
    }
  `,
})
export class FipeRangeCardComponent {
  readonly fipe = input.required<FipeReferenceSnapshot>();
}
