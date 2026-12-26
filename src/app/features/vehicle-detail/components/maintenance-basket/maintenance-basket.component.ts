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
}
