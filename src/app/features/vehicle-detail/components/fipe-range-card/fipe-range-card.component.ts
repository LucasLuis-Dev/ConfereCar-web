import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { FipeReferenceSnapshot } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-fipe-range-card',
  standalone: true,
  imports: [BadgeComponent, BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="price-section" id="precos">
      <div class="cc-section-head">
        <div>
          <h2>Termômetro de preço de mercado</h2>
          <p>Compare faixas recomendadas de negociação com a referência oficial FIPE.</p>
        </div>
        <cc-badge tone="primary">FIPE · referência oficial</cc-badge>
      </div>

      <div class="pricepanel">
        <div class="pricepanel__top">
          <div>
            <h3>Quanto vale este carro?</h3>
            <p>Código FIPE {{ fipe().fipeCode }} · Referência {{ fipe().referenceMonth }}</p>
          </div>
          <cc-badge tone="success">Atualizado em {{ fipe().referenceMonth }}</cc-badge>
        </div>

        <div class="marketgrid">
          <article class="marketcard">
            <span class="marketcard__label">Tabela FIPE</span>
            <strong class="marketcard__value">{{ fipe().fipePriceBrl | brlCurrency }}</strong>
            <span class="marketcard__note">Referência nacional</span>
            <div class="marketcard__track">
              <div class="marketcard__bar marketcard__bar--blue" style="width: 78%"></div>
            </div>
          </article>

          <article class="marketcard">
            <span class="marketcard__label">À vista · piso</span>
            <strong class="marketcard__value">{{ fipe().recommendedCashMinBrl | brlCurrency }}</strong>
            <span class="marketcard__note marketcard__note--green">Alvo de boa negociação</span>
            <div class="marketcard__track">
              <div class="marketcard__bar marketcard__bar--green" style="width: 62%"></div>
            </div>
          </article>

          <article class="marketcard">
            <span class="marketcard__label">À vista · teto</span>
            <strong class="marketcard__value">{{ fipe().recommendedCashMaxBrl | brlCurrency }}</strong>
            <span class="marketcard__note marketcard__note--green">Unidade bem conservada</span>
            <div class="marketcard__track">
              <div class="marketcard__bar marketcard__bar--green" style="width: 72%"></div>
            </div>
          </article>

          <article class="marketcard">
            <span class="marketcard__label">Lojas / Revendas</span>
            <strong class="marketcard__value">{{ dealerEstimate() | brlCurrency }}</strong>
            <span class="marketcard__note marketcard__note--amber">+9% · garantia legal de 90 dias</span>
            <div class="marketcard__track">
              <div class="marketcard__bar marketcard__bar--amber" style="width: 92%"></div>
            </div>
          </article>
        </div>

        <p class="pricepanel__foot">
          Estimativas baseadas na Tabela FIPE. O valor real varia conforme quilometragem, histórico de revisões e região.
        </p>
      </div>
    </section>
  `,
  styles: `
    .pricepanel {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 16px;
      padding: 22px;
    }
    .pricepanel__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 18px;
    }
    .pricepanel__top h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 800;
    }
    .pricepanel__top p {
      margin: 2px 0 0;
      font-size: 12.5px;
      color: var(--cc-text-muted);
    }
    .marketgrid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    .marketcard {
      border: 1px solid var(--cc-border);
      border-radius: 12px;
      padding: 15px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      background: var(--cc-surface);
    }
    .marketcard__label {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--cc-text-muted);
    }
    .marketcard__value {
      font-family: var(--cc-font-display);
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.4px;
      color: var(--cc-text);
    }
    .marketcard__note {
      font-size: 11.5px;
      color: var(--cc-text-muted);
    }
    .marketcard__note--green { color: var(--cc-primary); }
    .marketcard__note--amber { color: var(--cc-amber); }
    .marketcard__track {
      height: 5px;
      border-radius: 99px;
      background: var(--cc-divider);
      margin-top: 8px;
      overflow: hidden;
    }
    .marketcard__bar { height: 100%; border-radius: 99px; }
    .marketcard__bar--blue { background: var(--cc-blue); }
    .marketcard__bar--green { background: var(--cc-primary); }
    .marketcard__bar--amber { background: var(--cc-amber-bar); }
    .pricepanel__foot {
      margin: 14px 0 0;
      font-size: 11.5px;
      color: var(--cc-text-muted);
    }
    @media (max-width: 900px) {
      .marketgrid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 520px) {
      .marketgrid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class FipeRangeCardComponent {
  readonly fipe = input.required<FipeReferenceSnapshot>();

  protected readonly dealerEstimate = computed(() =>
    Math.round((this.fipe().fipePriceBrl * 1.09) / 100) * 100,
  );
}
