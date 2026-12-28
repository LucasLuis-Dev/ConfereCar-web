import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { simulatePaymentOptions } from './payment-simulator.util';

@Component({
  selector: 'cc-payment-simulator',
  standalone: true,
  imports: [BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './payment-simulator.component.html',
  styleUrl: './payment-simulator.component.scss',
})
export class PaymentSimulatorComponent {
  protected readonly carPrice = signal(45000);
  protected readonly downPaymentPct = signal(20);
  protected readonly months = signal(48);

  protected readonly financingRate = signal(1.89);
  protected readonly financingFee = signal(3.0);
  protected readonly consortiumAdminFee = signal(16.0);
  protected readonly consortiumReserveFund = signal(2.0);
  protected readonly consortiumReadjustment = signal(5.0);
  protected readonly savingsYield = signal(0.85);

  protected readonly pricePresets = [20000, 35000, 45000, 65000, 90000] as const;
  protected readonly downPresets = [
    { label: 'Sem entrada', pct: 0 },
    { label: '20%', pct: 20 },
    { label: '35%', pct: 35 },
    { label: '50%', pct: 50 },
  ] as const;
  protected readonly termPresets = [24, 36, 48, 60, 72] as const;
  protected readonly ratePresets = [
    { label: '1,49% a.m.', value: 1.49 },
    { label: '1,89% a.m.', value: 1.89 },
    { label: '2,49% a.m.', value: 2.49 },
  ] as const;

  protected readonly downPaymentBrl = computed(() =>
    Math.round((this.carPrice() * this.downPaymentPct()) / 100),
  );

  protected readonly result = computed(() =>
    simulatePaymentOptions({
      carPriceBrl: this.carPrice(),
      downPaymentBrl: this.downPaymentBrl(),
      months: this.months(),
      financingMonthlyRatePct: this.financingRate(),
      financingUpfrontFeePct: this.financingFee(),
      consortiumAdminFeePct: this.consortiumAdminFee(),
      consortiumReserveFundPct: this.consortiumReserveFund(),
      consortiumAnnualReadjustmentPct: this.consortiumReadjustment(),
      savingsMonthlyYieldPct: this.savingsYield(),
    }),
  );

  protected readonly maxTotal = computed(() => {
    const r = this.result();
    return Math.max(r.cash.totalPaidBrl, r.consortium.totalPaidBrl, r.financing.totalPaidBrl, 1);
  });

  protected barPercent(amount: number): number {
    return Math.max(0, Math.min(100, (amount / this.maxTotal()) * 100));
  }

  protected formatMultiplier(value: number): string {
    return `${value.toFixed(2).replace('.', ',')}x`;
  }

  protected formatPct(value: number): string {
    return `${Math.round(value)}%`;
  }

  protected onCarPriceSlider(event: Event): void {
    this.carPrice.set(Number((event.target as HTMLInputElement).value));
  }

  protected onDownPctSlider(event: Event): void {
    this.downPaymentPct.set(Number((event.target as HTMLInputElement).value));
  }

  protected updateNumber(target: { set: (v: number) => void }, event: Event): void {
    const raw = (event.target as HTMLInputElement).value.replace(',', '.');
    const parsed = Number(raw);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      target.set(parsed);
    }
  }
}
