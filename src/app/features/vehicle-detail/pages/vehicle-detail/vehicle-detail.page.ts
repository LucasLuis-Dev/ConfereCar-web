import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CompareStateService } from '../../../../core/services/compare-state.service';
import { VehicleDetail } from '../../models/vehicle-detail.model';
import {
  formatDefectSeverityLabel,
  formatFuelTypeLabel,
  formatKmL,
  formatShortFipeMonth,
  formatTimingTypeLabel,
  formatTransmissionLabel,
  toWebpUrl,
} from '../../../../core/utils/formatters.util';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { DefectsListComponent } from '../../components/defects-list/defects-list.component';
import { FipeHistoryChartComponent } from '../../components/fipe-history-chart/fipe-history-chart.component';
import { FipeRangeCardComponent } from '../../components/fipe-range-card/fipe-range-card.component';
import { MaintenanceBasketComponent } from '../../components/maintenance-basket/maintenance-basket.component';
import { MonthlyCostCalculatorComponent } from '../../components/monthly-cost-calculator/monthly-cost-calculator.component';
import { OwnerReviewsComponent } from '../../components/owner-reviews/owner-reviews.component';
import { ReviewVideosComponent } from '../../components/review-videos/review-videos.component';
import { VehicleDetailSkeletonComponent } from '../../components/vehicle-detail-skeleton/vehicle-detail-skeleton.component';
import { VehicleDetailFacade } from '../../facades/vehicle-detail.facade';

@Component({
  selector: 'cc-vehicle-detail-page',
  standalone: true,
  providers: [VehicleDetailFacade],
  imports: [
    RouterLink,
    EmptyStateComponent,
    ScrollRevealDirective,
    BrlCurrencyPipe,
    MaintenanceTierPipe,
    DefectsListComponent,
    MaintenanceBasketComponent,
    MonthlyCostCalculatorComponent,
    FipeHistoryChartComponent,
    FipeRangeCardComponent,
    OwnerReviewsComponent,
    ReviewVideosComponent,
    VehicleDetailSkeletonComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vehicle-detail.page.html',
  styleUrl: './vehicle-detail.page.scss',
})
export class VehicleDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  protected readonly compareState = inject(CompareStateService);
  protected readonly facade = inject(VehicleDetailFacade);

  protected readonly formatTransmission = formatTransmissionLabel;
  protected readonly formatFuel = formatFuelTypeLabel;
  protected readonly formatTiming = formatTimingTypeLabel;
  protected readonly formatConsumption = formatKmL;
  protected readonly formatShortMonth = formatShortFipeMonth;
  protected readonly formatSeverity = formatDefectSeverityLabel;
  protected readonly toWebp = toWebpUrl;

  ngOnInit(): void {
    const brandSlug = this.route.snapshot.paramMap.get('brandSlug') ?? '';
    const generationSlug = this.route.snapshot.paramMap.get('generationSlug') ?? '';
    this.facade.load(brandSlug, generationSlug);
  }

  protected versionLabel(displayName: string, modelName: string, engineCode: string | null): string {
    const clean = displayName.replace(/\s*\(\d{4}[–-]\d{4}\)\s*$/, '').trim();
    const stripped = clean.startsWith(modelName) ? clean.slice(modelName.length).trim() : clean;
    if (stripped && engineCode && !stripped.toLowerCase().includes(engineCode.toLowerCase())) {
      return `${stripped} · ${engineCode}`;
    }
    return stripped || (engineCode ? `Motor ${engineCode}` : '');
  }

  protected formatDisplacement(cc: number | null | undefined): string {
    if (!cc) return '-';
    return `${cc.toLocaleString('pt-BR')} cm³`;
  }

  protected scrollToDefects(): void {
    this.document.getElementById('defeitos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected scrollToMonthlyCost(): void {
    this.document.getElementById('custo-mensal')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected isInCompare(detail: VehicleDetail): boolean {
    return this.compareState.isSelected(detail.summary.brandSlug, detail.summary.generationSlug);
  }

  protected compareVehicle(detail: VehicleDetail): void {
    const ref = {
      brandSlug: detail.summary.brandSlug,
      generationSlug: detail.summary.generationSlug,
      brandName: detail.summary.brandName,
      modelName: detail.summary.modelName,
      displayName: detail.summary.displayName,
      thumbnailUrl: detail.summary.thumbnailUrl,
      fipePriceBrl: detail.fipeReference?.fipePriceBrl ?? detail.summary.fipePriceBrl,
    };

    if (!this.compareState.isSelected(ref.brandSlug, ref.generationSlug)) {
      if (this.compareState.isFull()) {
        this.compareState.replaceAt(2, ref);
      } else {
        this.compareState.add(ref);
      }
    }

    this.router.navigate(['/comparar'], {
      queryParams: { carros: this.compareState.getQueryParam() },
    });
  }

  protected formatTorque(kgfm: number | null | undefined): string {
    if (!kgfm) return '-';
    return `${kgfm.toFixed(1).replace('.', ',')} kgfm`;
  }
}
