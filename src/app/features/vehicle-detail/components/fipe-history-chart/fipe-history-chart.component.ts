import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { FipeHistoryPoint, FipeReferenceSnapshot } from '../../models/vehicle-detail.model';
import {
  FipePeriodOption,
  PlottedFipePoint,
  buildFipeHistorySummary,
} from './fipe-history-chart.util';

@Component({
  selector: 'cc-fipe-history-chart',
  standalone: true,
  imports: [BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fipe-history-chart.component.html',
  styleUrl: './fipe-history-chart.component.scss',
})
export class FipeHistoryChartComponent {
  readonly history = input<readonly FipeHistoryPoint[]>([]);
  readonly currentFipe = input<FipeReferenceSnapshot | null>(null);
  readonly modelName = input<string>('');

  protected readonly period = signal<FipePeriodOption>(12);
  protected readonly selectedIndex = signal<number | null>(null);

  protected readonly summary = computed(() =>
    buildFipeHistorySummary(this.history(), this.period()),
  );

  protected readonly activePoint = computed<PlottedFipePoint | null>(() => {
    const s = this.summary();
    if (!s || s.points.length === 0) return null;
    const idx = this.selectedIndex();
    if (idx !== null && idx >= 0 && idx < s.points.length) {
      return s.points[idx];
    }
    return s.points[s.points.length - 1];
  });

  protected setPeriod(value: FipePeriodOption): void {
    this.period.set(value);
    this.selectedIndex.set(null);
  }

  protected selectPoint(index: number): void {
    this.selectedIndex.set(index);
  }

  protected shouldShowXLabel(index: number, total: number): boolean {
    if (index === 0 || index === total - 1) return true;
    if (total <= 6) return true;
    return index % 2 === 0;
  }

  protected formatSignedPercent(value: number): string {
    const abs = Math.abs(value).toFixed(1).replace('.', ',');
    if (value > 0.05) return `+${abs}%`;
    if (value < -0.05) return `-${abs}%`;
    return '0,0%';
  }

  protected formatSignedBrl(value: number): string {
    const rounded = Math.round(Math.abs(value));
    const formatted = rounded.toLocaleString('pt-BR');
    if (value > 0) return `+R$ ${formatted}`;
    if (value < 0) return `-R$ ${formatted}`;
    return 'R$ 0';
  }
}
