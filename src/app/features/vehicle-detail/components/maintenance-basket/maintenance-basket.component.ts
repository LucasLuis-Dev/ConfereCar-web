import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceBasketSnapshot } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-maintenance-basket',
  standalone: true,
  imports: [DatePipe, BadgeComponent, BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="basket-section" id="pecas">
      <div class="cc-section-head">
        <div>
          <h2>Cesta de manutenção</h2>
          <p>Mediana de peças de desgaste básico de marcas confiáveis.</p>
        </div>
        <div class="basket-badges">
          <cc-badge tone="success">Atualizado em {{ basket().collectedAt | date: 'dd/MM/yyyy' }}</cc-badge>
          @if (basket().staleData) {
            <cc-badge tone="warning">Dados em cache</cc-badge>
          }
        </div>
      </div>

      <div class="tablewrap">
        <table class="basket-table">
          <thead>
            <tr>
              <th>Peça</th>
              <th>Marcas de referência</th>
              <th>Amostras</th>
              <th class="align-right">Preço médio</th>
            </tr>
          </thead>
          <tbody>
            @for (item of basket().items; track item.partCategory) {
              <tr>
                <td><strong>{{ item.partName }}</strong></td>
                <td class="muted">{{ item.trustedBrands.join(', ') }}</td>
                <td class="muted">{{ item.sampleSize }} anúncios</td>
                <td class="align-right price-cell">{{ item.medianPriceBrl | brlCurrency }}</td>
              </tr>
            }
          </tbody>
        </table>

        <div class="totalrow">
          <div>
            <strong>Total estimado da cesta</strong>
            <span>Valores de referência estimados · sem mão de obra</span>
          </div>
          <div class="totalrow__right">
            <strong class="totalrow__value">{{ basket().totalMedianBrl | brlCurrency }}</strong>
            @if (fipePercent()) {
              <cc-badge tone="success">{{ fipePercent() }}% da FIPE</cc-badge>
            }
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .basket-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .tablewrap {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 14px;
      overflow-x: auto;
    }
    .basket-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }
    .basket-table th {
      background: var(--cc-surface-muted);
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--cc-text-muted);
      padding: 12px 18px;
      text-align: left;
      border-bottom: 1px solid var(--cc-border);
    }
    .basket-table td {
      padding: 13px 18px;
      border-bottom: 1px solid var(--cc-divider);
      color: var(--cc-text);
    }
    .basket-table tbody tr:last-child td {
      border-bottom: 0;
    }
    .muted {
      color: var(--cc-text-muted);
    }
    .align-right {
      text-align: right !important;
      white-space: nowrap;
    }
    .price-cell {
      font-family: var(--cc-font-display);
      font-weight: 800;
    }
    .totalrow {
      background: var(--cc-total-tint);
      border-top: 1px solid var(--cc-border);
      padding: 16px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .totalrow strong {
      display: block;
      font-size: 14px;
    }
    .totalrow span {
      font-size: 12px;
      color: var(--cc-text-muted);
    }
    .totalrow__right {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .totalrow__value {
      font-family: var(--cc-font-display);
      font-size: 20px;
      font-weight: 800;
      color: var(--cc-primary);
    }
  `,
})
export class MaintenanceBasketComponent {
  readonly basket = input.required<MaintenanceBasketSnapshot>();
  readonly fipePriceBrl = input<number | null>(null);

  protected readonly fipePercent = computed(() => {
    const fipe = this.fipePriceBrl();
    if (!fipe || fipe <= 0) {
      return null;
    }
    return ((this.basket().totalMedianBrl / fipe) * 100).toFixed(1).replace('.', ',');
  });
}
