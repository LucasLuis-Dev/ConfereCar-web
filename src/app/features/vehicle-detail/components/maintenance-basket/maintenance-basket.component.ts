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
  templateUrl: './maintenance-basket.component.html',
  styleUrl: './maintenance-basket.component.scss',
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

  protected readonly breakdownItems = computed(() => {
    const items = this.basket().items;
    const total =
      this.basket().totalMedianBrl ||
      items.reduce((sum, item) => sum + item.medianPriceBrl, 0);
    if (total <= 0 || items.length === 0) {
      return [];
    }

    return [...items]
      .sort((a, b) => b.medianPriceBrl - a.medianPriceBrl)
      .map((item) => {
        const rawPct = (item.medianPriceBrl / total) * 100;
        const sharePct = Math.round(rawPct * 10) / 10;
        return {
          partCategory: item.partCategory,
          partName: item.partName,
          medianPriceBrl: item.medianPriceBrl,
          sharePct,
          shareLabel: `${sharePct.toFixed(sharePct >= 10 ? 0 : 1).replace('.', ',')}%`,
          barWidthPct: Math.max(4, Math.min(100, rawPct)),
        };
      });
  });
}
