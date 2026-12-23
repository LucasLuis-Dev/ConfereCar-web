import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceBasketSnapshot } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-maintenance-basket',
  standalone: true,
  imports: [DatePipe, BadgeComponent, BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-card basket">
      <div class="basket__header">
        <div>
          <h2 class="section-title">Cesta de manutenção (mediana)</h2>
          <p class="basket__date">
            Última atualização: {{ basket().collectedAt | date: 'dd/MM/yyyy' }}
            @if (basket().staleData) {
              <cc-badge tone="warning">Dados em cache</cc-badge>
            }
          </p>
        </div>
        <strong class="basket__total">{{ basket().totalMedianBrl | brlCurrency }}</strong>
      </div>

      <div class="basket__table-wrap">
        <table class="basket__table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Marcas confiáveis</th>
              <th>Amostras</th>
              <th class="align-right">Mediana</th>
            </tr>
          </thead>
          <tbody>
            @for (item of basket().items; track item.partCategory) {
              <tr>
                <td>
                  <strong>{{ item.partName }}</strong>
                </td>
                <td class="muted">{{ item.trustedBrands.join(', ') }}</td>
                <td class="muted">{{ item.sampleSize }}</td>
                <td class="align-right"><strong>{{ item.medianPriceBrl | brlCurrency }}</strong></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: `
    .section-title { margin: 0; font-size: 1.1875rem; }
    .basket__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1rem;
    }
    .basket__date {
      margin: 0.25rem 0 0;
      font-size: 0.8125rem;
      color: var(--cc-text-muted);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .basket__total { font-size: 1.5rem; color: var(--cc-text); }
    .basket__table-wrap { overflow-x: auto; }
    .basket__table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .basket__table th,
    .basket__table td {
      padding: 0.7rem 0.5rem;
      border-bottom: 1px solid var(--cc-border);
      text-align: left;
    }
    .basket__table th { font-size: 0.75rem; text-transform: uppercase; color: var(--cc-text-muted); }
    .muted { color: var(--cc-text-muted); }
    .align-right { text-align: right !important; white-space: nowrap; }
  `,
})
export class MaintenanceBasketComponent {
  readonly basket = input.required<MaintenanceBasketSnapshot>();
}
