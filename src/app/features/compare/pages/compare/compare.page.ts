import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CompareStateService } from '../../../../core/services/compare-state.service';
import { ToastService } from '../../../../core/services/toast.service';
import {
  formatBrl,
  formatDefectSeverityLabel,
  formatShortFipeMonth,
  formatTransmissionLabel,
  formatUsageProfileLabel,
  toWebpUrl,
} from '../../../../core/utils/formatters.util';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { VehicleCardSummary } from '../../../catalog/models/catalog.model';
import { VehicleDetail } from '../../../vehicle-detail/models/vehicle-detail.model';
import { ComparePickerComponent } from '../../components/compare-picker/compare-picker.component';
import { CompareFacade } from '../../facades/compare.facade';
import {
  CompareVehicleRef,
  MAX_COMPARE_VEHICLES,
  POPULAR_COMPARISONS,
  PopularComparison,
  getVersionSubtitle,
  parseCompareParam,
  serializeCompareParam,
} from '../../models/compare.model';

interface CompareSlotView {
  readonly index: number;
  readonly ref: CompareVehicleRef | null;
  readonly detail: VehicleDetail | null;
}

@Component({
  selector: 'cc-compare-page',
  standalone: true,
  providers: [CompareFacade],
  imports: [
    RouterLink,
    SpinnerComponent,
    EmptyStateComponent,
    BrlCurrencyPipe,
    MaintenanceTierPipe,
    ComparePickerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './compare.page.html',
  styleUrl: './compare.page.scss',
})
export class ComparePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly compareState = inject(CompareStateService);
  protected readonly facade = inject(CompareFacade);
  private readonly toast = inject(ToastService);

  protected readonly popularComparisons = POPULAR_COMPARISONS;
  protected readonly maxVehicles = MAX_COMPARE_VEHICLES;

  protected readonly jumpSections = [
    { id: 'veredito', num: '02', label: 'Veredito rápido' },
    { id: 'preco-manutencao', num: '03', label: 'Preço e cesta' },
    { id: 'motor-consumo', num: '04', label: 'Motor e consumo' },
    { id: 'cesta-pecas', num: '05', label: 'Peças item a item' },
    { id: 'defeitos-cronicos', num: '06', label: 'Alertas crônicos' },
    { id: 'pros-contras', num: '07', label: 'Prós e contras' },
  ] as const;

  protected readonly pickerOpen = signal(false);
  protected readonly activeSlotIndex = signal<number>(0);
  protected readonly pickerTitle = signal('Escolher carro para comparar');
  protected readonly linkCopied = signal(false);

  protected readonly formatTransmission = formatTransmissionLabel;
  protected readonly formatShortMonth = formatShortFipeMonth;
  protected readonly formatSeverity = formatDefectSeverityLabel;
  protected readonly formatProfile = formatUsageProfileLabel;
  protected readonly formatCurrency = formatBrl;
  protected readonly toWebp = toWebpUrl;
  protected readonly versionSubtitle = getVersionSubtitle;

  private copyTimer: ReturnType<typeof setTimeout> | null = null;
  private isApplyingPresetOrUrl = false;

  protected readonly slots = computed<readonly CompareSlotView[]>(() => {
    const refs = this.compareState.items();
    const details = this.facade.vehicles();
    const count = refs.length >= 2 ? MAX_COMPARE_VEHICLES : 2;
    const list: CompareSlotView[] = [];

    for (let i = 0; i < count; i++) {
      const ref = refs[i] ?? null;
      const detail = ref
        ? (details.find(
            (d) =>
              d.summary.brandSlug === ref.brandSlug &&
              d.summary.generationSlug === ref.generationSlug,
          ) ?? null)
        : null;
      list.push({ index: i, ref, detail });
    }

    return list;
  });

  protected readonly columnCount = computed(() => Math.max(this.facade.vehicles().length, 1));

  protected readonly showComparison = computed(
    () => !this.facade.loading() && this.facade.vehicles().length >= 2,
  );

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => {
      if (this.copyTimer) {
        clearTimeout(this.copyTimer);
      }
    });

    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        if (this.isApplyingPresetOrUrl) {
          this.isApplyingPresetOrUrl = false;
          return;
        }

        const rawParam = params.get('carros');
        if (rawParam) {
          const parsed = parseCompareParam(rawParam);
          this.compareState.setAll(parsed);
          this.facade.loadFromRefs(parsed);
          return;
        }

        const saved = this.compareState.items();
        if (saved.length > 0) {
          this.syncUrl(saved, true);
          this.facade.loadFromRefs(saved);
        } else {
          this.facade.loadFromRefs([]);
        }
      });
  }

  protected openPickerForSlot(index: number, replacing = false): void {
    this.activeSlotIndex.set(index);
    this.pickerTitle.set(
      replacing
        ? `Trocar ${index + 1}º carro`
        : `Adicionar ${index + 1}º carro para comparar`,
    );
    this.facade.ensureCatalogLoaded();
    this.pickerOpen.set(true);
  }

  protected openNextEmptySlot(): void {
    const nextIndex = Math.min(this.compareState.count(), MAX_COMPARE_VEHICLES - 1);
    const replacing = this.compareState.count() >= MAX_COMPARE_VEHICLES;
    this.openPickerForSlot(nextIndex, replacing);
  }

  protected scrollToSection(sectionId: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.document.getElementById(sectionId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  protected closePicker(): void {
    this.pickerOpen.set(false);
  }

  protected onVehiclePicked(vehicle: VehicleCardSummary): void {
    const ref: CompareVehicleRef = {
      brandSlug: vehicle.brandSlug,
      generationSlug: vehicle.generationSlug,
      brandName: vehicle.brandName,
      modelName: vehicle.modelName,
      displayName: vehicle.displayName,
      thumbnailUrl: vehicle.thumbnailUrl,
      fipePriceBrl: vehicle.fipePriceBrl,
    };

    const slotIdx = this.activeSlotIndex();
    const current = this.compareState.items();

    if (slotIdx < current.length) {
      this.compareState.replaceAt(slotIdx, ref);
    } else {
      this.compareState.add(ref);
    }

    this.pickerOpen.set(false);
    const updated = this.compareState.items();
    this.facade.loadFromRefs(updated);
    this.syncUrl(updated, false);
  }

  protected removeVehicle(brandSlug: string, generationSlug: string): void {
    this.compareState.remove(brandSlug, generationSlug);
    const updated = this.compareState.items();
    this.facade.loadFromRefs(updated);
    this.syncUrl(updated, true);
  }

  protected clearAll(): void {
    this.compareState.clear();
    this.facade.loadFromRefs([]);
    this.syncUrl([], true);
  }

  protected loadPopular(preset: PopularComparison): void {
    const refs: CompareVehicleRef[] = preset.vehicles.map((item) => ({
      brandSlug: item.brandSlug,
      generationSlug: item.generationSlug,
    }));
    this.compareState.setAll(refs);
    this.facade.loadFromRefs(refs);
    this.syncUrl(refs, false);
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  protected copyShareLink(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const param = serializeCompareParam(this.compareState.items());
    const url = param
      ? `${window.location.origin}/comparar?carros=${encodeURIComponent(param)}`
      : `${window.location.origin}/comparar`;

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(
        () => this.flashCopied(),
        () => this.flashCopied(),
      );
    } else {
      this.flashCopied();
    }
  }

  protected fipeLabel(detail: VehicleDetail): string {
    const year = detail.summary.fipeReferenceYear ?? detail.summary.yearStart;
    const month = formatShortFipeMonth(
      detail.fipeReference?.referenceMonth ?? detail.summary.fipeReferenceMonth,
    );
    return month ? `FIPE ${year} · ${month}` : `FIPE ${year}`;
  }

  protected slotButtonLabel(index: number): string {
    if (index === 0) return 'Adicionar 1º carro';
    if (index === 1) return 'Adicionar 2º carro';
    return 'Adicionar 3º carro';
  }

  protected defectCountLabel(total: number, severe: number): string {
    if (severe === 0) {
      return `${total} alerta${total === 1 ? '' : 's'} (nenhum grave)`;
    }
    return `${total} alerta${total === 1 ? '' : 's'} (${severe} grave${severe === 1 ? '' : 's'})`;
  }

  private flashCopied(): void {
    this.linkCopied.set(true);
    this.toast.show('Link da comparação copiado!', 'success');
    if (this.copyTimer) {
      clearTimeout(this.copyTimer);
    }
    this.copyTimer = setTimeout(() => {
      this.linkCopied.set(false);
      this.copyTimer = null;
    }, 2400);
  }

  private syncUrl(refs: readonly CompareVehicleRef[], replaceUrl: boolean): void {
    const param = serializeCompareParam(refs);
    this.isApplyingPresetOrUrl = true;
    this.router
      .navigate([], {
        relativeTo: this.route,
        queryParams: param ? { carros: param } : { carros: null },
        queryParamsHandling: 'merge',
        replaceUrl,
      })
      .finally(() => {
        this.isApplyingPresetOrUrl = false;
      });
  }
}
