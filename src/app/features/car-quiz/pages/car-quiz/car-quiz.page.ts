import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { APP_CONFIG } from '../../../../core/config/app-config.token';
import { CompareStateService } from '../../../../core/services/compare-state.service';
import { SeoService } from '../../../../core/services/seo.service';
import {
  formatBrl,
  formatTransmissionLabel,
  toWebpUrl,
} from '../../../../core/utils/formatters.util';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { VehicleCardSummary } from '../../../catalog/models/catalog.model';
import { CatalogApiService } from '../../../catalog/services/catalog-api.service';
import { getVersionSubtitle, serializeCompareParam } from '../../../compare/models/compare.model';
import {
  CarQuizAnswers,
  QUIZ_BUDGET_OPTIONS,
  QUIZ_MAINTENANCE_OPTIONS,
  QUIZ_TRANSMISSION_OPTIONS,
  QUIZ_USAGE_OPTIONS,
  QuizBudgetId,
  QuizMaintenancePref,
  QuizTransmissionPref,
  QuizUsagePref,
} from '../../models/car-quiz.model';
import { findQuizBudgetOption, recommendVehicles } from '../../models/car-quiz.scoring';

@Component({
  selector: 'cc-car-quiz-page',
  standalone: true,
  imports: [RouterLink, SpinnerComponent, EmptyStateComponent, BrlCurrencyPipe, MaintenanceTierPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './car-quiz.page.html',
  styleUrl: './car-quiz.page.scss',
})
export class CarQuizPage implements OnInit {
  private readonly catalogApi = inject(CatalogApiService);
  private readonly compareState = inject(CompareStateService);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);
  private readonly appConfig = inject(APP_CONFIG);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly budgetOptions = QUIZ_BUDGET_OPTIONS;
  protected readonly transmissionOptions = QUIZ_TRANSMISSION_OPTIONS;
  protected readonly usageOptions = QUIZ_USAGE_OPTIONS;
  protected readonly maintenanceOptions = QUIZ_MAINTENANCE_OPTIONS;

  protected readonly step = signal<1 | 2 | 3 | 4 | 5>(1);
  protected readonly catalogLoading = signal(false);
  protected readonly catalogError = signal<string | null>(null);
  protected readonly catalog = signal<readonly VehicleCardSummary[]>([]);

  protected readonly budgetId = signal<QuizBudgetId>('23k-35k');
  protected readonly transmission = signal<QuizTransmissionPref>('MANUAL');
  protected readonly usage = signal<QuizUsagePref>('PRIMEIRO_CARRO');
  protected readonly maintenance = signal<QuizMaintenancePref>('LOW');

  protected readonly toWebp = toWebpUrl;
  protected readonly formatTransmission = formatTransmissionLabel;
  protected readonly formatCurrency = formatBrl;
  protected readonly versionSubtitle = getVersionSubtitle;

  protected readonly currentAnswers = computed<CarQuizAnswers>(() => ({
    budgetId: this.budgetId(),
    transmission: this.transmission(),
    usage: this.usage(),
    maintenance: this.maintenance(),
  }));

  protected readonly selectedBudget = computed(() => findQuizBudgetOption(this.budgetId()));

  protected readonly selectedTransmissionLabel = computed(
    () => this.transmissionOptions.find((o) => o.id === this.transmission())?.label ?? '',
  );

  protected readonly selectedUsageLabel = computed(
    () => this.usageOptions.find((o) => o.id === this.usage())?.label ?? '',
  );

  protected readonly selectedMaintenanceLabel = computed(
    () => this.maintenanceOptions.find((o) => o.id === this.maintenance())?.label ?? '',
  );

  protected readonly recommendations = computed(() =>
    recommendVehicles(this.catalog(), this.currentAnswers(), 3),
  );

  protected readonly progressPercent = computed(() => {
    const s = this.step();
    return s >= 5 ? 100 : s * 25;
  });

  protected readonly catalogQueryParams = computed(() => {
    const budget = this.selectedBudget();
    const params: Record<string, string | number> = {
      usageProfile: this.usage(),
    };
    if (budget.maxCarPriceBrl !== null) {
      params['maxPrice'] = budget.maxCarPriceBrl;
    }
    if (this.transmission() === 'MANUAL') {
      params['transmission'] = 'MANUAL';
    }
    if (this.maintenance() === 'LOW') {
      params['maintenanceTier'] = 'LOW';
    }
    return params;
  });

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'Qual carro usado combina comigo? Quiz rápido | ConfereCar',
      description:
        'Responda 4 perguntas rápidas e descubra os 3 carros usados do Brasil que melhor cabem no seu orçamento e perfil, prontos para comparar.',
      canonicalUrl: `${this.appConfig.siteUrl}/descobrir-carro`,
    });
    this.loadCatalog();
  }

  protected loadCatalog(): void {
    if (this.catalog().length > 0 || this.catalogLoading()) {
      return;
    }

    this.catalogLoading.set(true);
    this.catalogError.set(null);

    forkJoin([
      this.catalogApi.searchVehicles({ page: 0, size: 100 }),
      this.catalogApi.searchVehicles({ page: 1, size: 100 }).pipe(catchError(() => of(null))),
    ]).subscribe({
      next: ([page0, page1]) => {
        const items: VehicleCardSummary[] = [...page0.content];
        if (page1) {
          items.push(...page1.content);
        }
        this.catalog.set(items);
        this.catalogLoading.set(false);
      },
      error: () => {
        this.catalogError.set('Não foi possível carregar o catálogo para gerar recomendações.');
        this.catalogLoading.set(false);
      },
    });
  }

  protected chooseBudget(id: QuizBudgetId): void {
    this.budgetId.set(id);
    this.step.set(2);
  }

  protected chooseTransmission(pref: QuizTransmissionPref): void {
    this.transmission.set(pref);
    this.step.set(3);
  }

  protected chooseUsage(pref: QuizUsagePref): void {
    this.usage.set(pref);
    this.step.set(4);
  }

  protected chooseMaintenance(pref: QuizMaintenancePref): void {
    this.maintenance.set(pref);
    this.step.set(5);
    if (this.catalog().length === 0) {
      this.loadCatalog();
    }
    this.scrollTop();
  }

  protected goBack(): void {
    const current = this.step();
    if (current > 1) {
      this.step.set((current - 1) as 1 | 2 | 3 | 4 | 5);
    }
  }

  protected restart(): void {
    this.step.set(1);
    this.scrollTop();
  }

  protected compareTopThree(): void {
    const refs = this.recommendations().map((rec) => ({
      brandSlug: rec.vehicle.brandSlug,
      generationSlug: rec.vehicle.generationSlug,
      brandName: rec.vehicle.brandName,
      modelName: rec.vehicle.modelName,
      displayName: rec.vehicle.displayName,
      thumbnailUrl: rec.vehicle.thumbnailUrl,
      fipePriceBrl: rec.vehicle.fipePriceBrl,
    }));

    if (refs.length === 0) {
      return;
    }

    this.compareState.setAll(refs);
    this.router.navigate(['/comparar'], {
      queryParams: { carros: serializeCompareParam(refs) },
    });
  }

  protected isCompared(vehicle: VehicleCardSummary): boolean {
    return this.compareState.isSelected(vehicle.brandSlug, vehicle.generationSlug);
  }

  protected toggleCompare(vehicle: VehicleCardSummary): void {
    this.compareState.toggle({
      brandSlug: vehicle.brandSlug,
      generationSlug: vehicle.generationSlug,
      brandName: vehicle.brandName,
      modelName: vehicle.modelName,
      displayName: vehicle.displayName,
      thumbnailUrl: vehicle.thumbnailUrl,
      fipePriceBrl: vehicle.fipePriceBrl,
    });
  }

  private scrollTop(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
