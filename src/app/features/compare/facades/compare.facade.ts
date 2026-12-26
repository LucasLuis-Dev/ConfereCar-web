import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, of } from 'rxjs';
import { APP_CONFIG } from '../../../core/config/app-config.token';
import { CompareStateService } from '../../../core/services/compare-state.service';
import { SeoService } from '../../../core/services/seo.service';
import {
  formatBrl,
  formatFuelTypeLabel,
  formatKmL,
  formatMaintenanceTierLabel,
  formatShortFipeMonth,
  formatTimingTypeLabel,
  formatTransmissionLabel,
} from '../../../core/utils/formatters.util';
import { MaintenanceTier } from '../../../shared/models/vehicle-enums.model';
import { VehicleCardSummary } from '../../catalog/models/catalog.model';
import { CatalogApiService } from '../../catalog/services/catalog-api.service';
import { VehicleDetail } from '../../vehicle-detail/models/vehicle-detail.model';
import { VehicleDetailApiService } from '../../vehicle-detail/services/vehicle-detail-api.service';
import {
  COMPARE_PART_CATEGORIES,
  CompareHighlight,
  CompareMetricCell,
  CompareMetricRow,
  ComparePartRow,
  CompareVehicleRef,
  serializeCompareParam,
  vehicleKey,
} from '../models/compare.model';

const TIER_RANK: Record<MaintenanceTier, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
};

@Injectable()
export class CompareFacade {
  private readonly compareState = inject(CompareStateService);
  private readonly detailApi = inject(VehicleDetailApiService);
  private readonly catalogApi = inject(CatalogApiService);
  private readonly seo = inject(SeoService);
  private readonly appConfig = inject(APP_CONFIG);

  private readonly detailCache = new Map<string, VehicleDetail>();
  private catalogLoaded = false;

  readonly vehicles = signal<readonly VehicleDetail[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly onlyDifferences = signal(false);
  readonly catalogLoading = signal(false);
  readonly catalogVehicles = signal<readonly VehicleCardSummary[]>([]);

  readonly severeDefectCounts = computed(() =>
    this.vehicles().map((v) =>
      v.chronicDefects.filter((d) => d.severity === 'HIGH' || d.severity === 'CRITICAL').length,
    ),
  );

  readonly bestSevereDefectCount = computed(() => {
    const counts = this.severeDefectCounts();
    if (counts.length < 2) {
      return null;
    }
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    return min < max ? min : null;
  });

  readonly highlights = computed<readonly CompareHighlight[]>(() => {
    const list = this.vehicles();
    if (list.length < 2) {
      return [];
    }

    const result: CompareHighlight[] = [];

    const fipeValues = list.map((v) => v.fipeReference?.fipePriceBrl ?? v.summary.fipePriceBrl);
    const fipeWinner = this.findNumericExtreme(fipeValues, 'min');
    if (fipeWinner !== null) {
      const valid = fipeValues.filter((x): x is number => x !== null && !Number.isNaN(x));
      const diff = Math.max(...valid) - valid.reduce((a, b) => Math.min(a, b), Infinity);
      const winner = list[fipeWinner];
      result.push({
        label: 'Menor preço FIPE',
        winnerName: this.shortName(winner),
        detail: `Até ${formatBrl(diff)} mais barato que o mais caro`,
        tone: 'blue',
      });
    }

    const basketValues = list.map(
      (v) => v.maintenanceBasket?.totalMedianBrl ?? v.summary.maintenanceBasketBrl,
    );
    const basketWinner = this.findNumericExtreme(basketValues, 'min');
    if (basketWinner !== null) {
      const valid = basketValues.filter((x): x is number => x !== null && !Number.isNaN(x));
      const diff = Math.max(...valid) - valid.reduce((a, b) => Math.min(a, b), Infinity);
      const winner = list[basketWinner];
      result.push({
        label: 'Menor cesta de peças',
        winnerName: this.shortName(winner),
        detail: `Economia de até ${formatBrl(diff)} na revisão básica`,
        tone: 'primary',
      });
    }

    const urbanValues = list.map((v) => v.realConsumption?.urbanKmL ?? null);
    const urbanWinner = this.findNumericExtreme(urbanValues, 'max');
    if (urbanWinner !== null) {
      const winner = list[urbanWinner];
      result.push({
        label: 'Mais econômico na cidade',
        winnerName: this.shortName(winner),
        detail: `${formatKmL(urbanValues[urbanWinner])} na gasolina`,
        tone: 'primary',
      });
    }

    const severeCounts = this.severeDefectCounts();
    const minSevere = Math.min(...severeCounts);
    const maxSevere = Math.max(...severeCounts);
    if (minSevere < maxSevere) {
      const winnerIdx = severeCounts.indexOf(minSevere);
      const winner = list[winnerIdx];
      const countText =
        minSevere === 0
          ? 'Nenhum alerta grave ou crítico'
          : minSevere === 1
            ? '1 alerta grave ou crítico'
            : `${minSevere} alertas graves ou críticos`;
      result.push({
        label: 'Menos alertas graves',
        winnerName: this.shortName(winner),
        detail: countText,
        tone: 'amber',
      });
    }

    return result;
  });

  readonly priceRows = computed<readonly CompareMetricRow[]>(() => {
    const list = this.vehicles();
    if (list.length === 0) {
      return [];
    }

    const fipePrices = list.map((v) => v.fipeReference?.fipePriceBrl ?? v.summary.fipePriceBrl);
    const basketPrices = list.map(
      (v) => v.maintenanceBasket?.totalMedianBrl ?? v.summary.maintenanceBasketBrl,
    );
    const basketPercents = list.map((v, i) => {
      const fipe = fipePrices[i];
      const basket = basketPrices[i];
      if (!fipe || !basket) {
        return null;
      }
      return (basket / fipe) * 100;
    });
    const tierRanks = list.map((v) => TIER_RANK[v.summary.maintenanceTier]);
    const ratings = list.map((v) => v.summary.ownerRating);

    return [
      this.buildNumericRow(
        'fipe',
        'Preço FIPE',
        fipePrices,
        'min',
        (val, i) => formatBrl(val),
        (i) => {
          const v = list[i];
          const year = v.summary.fipeReferenceYear ?? v.summary.yearStart;
          const month = formatShortFipeMonth(
            v.fipeReference?.referenceMonth ?? v.summary.fipeReferenceMonth,
          );
          return month ? `FIPE ${year} · ${month}` : `FIPE ${year}`;
        },
        'Menor valor',
      ),
      {
        id: 'cash-range',
        label: 'Faixa recomendada à vista',
        cells: list.map((v) => {
          const fipe = v.fipeReference;
          if (!fipe) {
            return { text: '-' };
          }
          return {
            text: `${formatBrl(fipe.recommendedCashMinBrl)} a ${formatBrl(fipe.recommendedCashMaxBrl)}`,
          };
        }),
        allEqual: this.areStringsEqual(
          list.map((v) =>
            v.fipeReference
              ? `${v.fipeReference.recommendedCashMinBrl}-${v.fipeReference.recommendedCashMaxBrl}`
              : '-',
          ),
        ),
      },
      this.buildNumericRow(
        'basket',
        'Cesta de manutenção',
        basketPrices,
        'min',
        (val) => formatBrl(val),
        () => 'Peças de desgaste básico',
        'Mais barata',
      ),
      this.buildNumericRow(
        'basket-pct',
        'Cesta em % da FIPE',
        basketPercents,
        'min',
        (val) => (val === null ? '-' : `${val.toFixed(1).replace('.', ',')}%`),
        () => 'Quanto menor, mais leve no bolso',
        'Melhor relação',
      ),
      this.buildTierRow(list, tierRanks),
      this.buildNumericRow(
        'rating',
        'Nota dos donos',
        ratings,
        'max',
        (val) => (val === null ? '-' : `★ ${val.toFixed(1).replace('.', ',')}`),
        (i) => `${list[i].ownerReviews.length} relatos analisados`,
        'Melhor avaliado',
      ),
    ];
  });

  readonly specRows = computed<readonly CompareMetricRow[]>(() => {
    const list = this.vehicles();
    if (list.length === 0) {
      return [];
    }

    const engineTexts = list.map((v) => v.summary.engineCode ?? '-');
    const transTexts = list.map((v) => formatTransmissionLabel(v.summary.transmission));
    const fuelTexts = list.map((v) =>
      v.specs?.fuelType ? formatFuelTypeLabel(v.specs.fuelType) : '-',
    );
    const timings = list.map((v) => v.specs?.timingType ?? null);
    const hasChain = timings.includes('TIMING_CHAIN');
    const hasBelt = timings.includes('TIMING_BELT');

    return [
      {
        id: 'engine',
        label: 'Motor / Código',
        cells: engineTexts.map((text) => ({ text })),
        allEqual: this.areStringsEqual(engineTexts),
      },
      {
        id: 'transmission',
        label: 'Câmbio',
        cells: transTexts.map((text) => ({ text })),
        allEqual: this.areStringsEqual(transTexts),
      },
      {
        id: 'fuel',
        label: 'Combustível',
        cells: fuelTexts.map((text) => ({ text })),
        allEqual: this.areStringsEqual(fuelTexts),
      },
      {
        id: 'timing',
        label: 'Sincronismo',
        cells: timings.map((t) => {
          if (!t) {
            return { text: '-' };
          }
          const isWinner = list.length >= 2 && hasChain && hasBelt && t === 'TIMING_CHAIN';
          return {
            text: formatTimingTypeLabel(t),
            isWinner,
            badge: isWinner ? 'Menor custo preventivo' : undefined,
          };
        }),
        allEqual: this.areStringsEqual(timings.map((t) => t ?? '-')),
      },
      this.buildNumericRow(
        'displacement',
        'Cilindrada',
        list.map((v) => v.specs?.displacementCc ?? null),
        'none',
        (val) => (val === null ? '-' : `${val.toLocaleString('pt-BR')} cm³`),
      ),
      this.buildNumericRow(
        'power',
        'Potência',
        list.map((v) => v.specs?.powerHp ?? null),
        'max',
        (val) => (val === null ? '-' : `${val} cv`),
        undefined,
        'Mais potente',
      ),
      this.buildNumericRow(
        'torque',
        'Torque',
        list.map((v) => v.specs?.torqueKgfm ?? null),
        'max',
        (val) => (val === null ? '-' : `${val.toFixed(1).replace('.', ',')} kgfm`),
        undefined,
        'Mais torque',
      ),
      this.buildNumericRow(
        'urban',
        'Consumo urbano (gasolina)',
        list.map((v) => v.realConsumption?.urbanKmL ?? null),
        'max',
        (val) => formatKmL(val),
        undefined,
        'Mais econômico',
      ),
      this.buildNumericRow(
        'highway',
        'Consumo rodoviário (gasolina)',
        list.map((v) => v.realConsumption?.highwayKmL ?? null),
        'max',
        (val) => formatKmL(val),
        undefined,
        'Mais econômico',
      ),
      this.buildNumericRow(
        'trunk',
        'Porta-malas',
        list.map((v) => v.specs?.trunkCapacityLiters ?? null),
        'max',
        (val) => (val === null ? '-' : `${val} L`),
        undefined,
        'Maior espaço',
      ),
    ];
  });

  readonly partRows = computed<readonly ComparePartRow[]>(() => {
    const list = this.vehicles();
    if (list.length === 0) {
      return [];
    }

    return COMPARE_PART_CATEGORIES.map(({ category, label }) => {
      const items = list.map((v) =>
        v.maintenanceBasket?.items.find((item) => item.partCategory === category) ?? null,
      );
      const prices = items.map((item) => item?.medianPriceBrl ?? null);
      const bestSet = this.findWinners(prices, 'min');
      const allEqual = this.areNumbersEqual(prices);

      return {
        category,
        label,
        cells: items.map((item, idx) => ({
          priceText: item ? formatBrl(item.medianPriceBrl) : '-',
          partName: item?.partName ?? 'Não informado',
          isWinner: bestSet.has(idx),
        })),
        allEqual,
      };
    });
  });

  readonly visiblePriceRows = computed(() =>
    this.onlyDifferences()
      ? this.priceRows().filter((row) => !row.allEqual)
      : this.priceRows(),
  );

  readonly visibleSpecRows = computed(() =>
    this.onlyDifferences()
      ? this.specRows().filter((row) => !row.allEqual)
      : this.specRows(),
  );

  readonly visiblePartRows = computed(() =>
    this.onlyDifferences()
      ? this.partRows().filter((row) => !row.allEqual)
      : this.partRows(),
  );

  loadFromRefs(refs: readonly CompareVehicleRef[]): void {
    if (refs.length === 0) {
      this.vehicles.set([]);
      this.loading.set(false);
      this.error.set(null);
      this.updateSeo([]);
      return;
    }

    const orderedKeys = refs.map((r) => vehicleKey(r.brandSlug, r.generationSlug));
    const missing = refs.filter(
      (r) => !this.detailCache.has(vehicleKey(r.brandSlug, r.generationSlug)),
    );

    if (missing.length === 0) {
      const list = orderedKeys
        .map((key) => this.detailCache.get(key))
        .filter((d): d is VehicleDetail => Boolean(d));
      for (const detail of list) {
        this.compareState.hydrateMetadata(detail);
      }
      this.vehicles.set(list);
      this.loading.set(false);
      this.error.set(null);
      this.updateSeo(list);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const requests = missing.map((ref) =>
      this.detailApi.getDetail(ref.brandSlug, ref.generationSlug).pipe(
        catchError(() => of(null)),
      ),
    );

    forkJoin(requests).subscribe({
      next: (results) => {
        for (const detail of results) {
          if (detail) {
            const key = vehicleKey(detail.summary.brandSlug, detail.summary.generationSlug);
            this.detailCache.set(key, detail);
            this.compareState.hydrateMetadata(detail);
          }
        }

        const ordered = orderedKeys
          .map((key) => this.detailCache.get(key))
          .filter((d): d is VehicleDetail => Boolean(d));

        const failedCount = results.filter((d) => d === null).length;
        this.vehicles.set(ordered);
        this.loading.set(false);
        this.error.set(
          failedCount > 0 && ordered.length === 0
            ? 'Não foi possível carregar os veículos selecionados. Tente escolher novamente.'
            : null,
        );
        this.updateSeo(ordered);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Erro ao carregar dados para comparação. Tente novamente em instantes.');
      },
    });
  }

  ensureCatalogLoaded(): void {
    if (this.catalogLoaded || this.catalogLoading()) {
      return;
    }

    this.catalogLoading.set(true);

    forkJoin([
      this.catalogApi.searchVehicles({ page: 0, size: 100 }),
      this.catalogApi.searchVehicles({ page: 1, size: 100 }).pipe(catchError(() => of(null))),
    ]).subscribe({
      next: ([page0, page1]) => {
        const combined: VehicleCardSummary[] = [...page0.content];
        if (page1) {
          combined.push(...page1.content);
        }

        if (page0.totalPages > 2) {
          const extraPages = [];
          for (let p = 2; p < page0.totalPages; p++) {
            extraPages.push(
              this.catalogApi.searchVehicles({ page: p, size: 100 }).pipe(catchError(() => of(null))),
            );
          }
          forkJoin(extraPages).subscribe({
            next: (pages) => {
              for (const pg of pages) {
                if (pg) {
                  combined.push(...pg.content);
                }
              }
              this.catalogVehicles.set(this.dedupeCatalog(combined));
              this.catalogLoaded = true;
              this.catalogLoading.set(false);
            },
            error: () => {
              this.catalogVehicles.set(this.dedupeCatalog(combined));
              this.catalogLoaded = true;
              this.catalogLoading.set(false);
            },
          });
          return;
        }

        this.catalogVehicles.set(this.dedupeCatalog(combined));
        this.catalogLoaded = true;
        this.catalogLoading.set(false);
      },
      error: () => {
        this.catalogLoading.set(false);
      },
    });
  }

  toggleOnlyDifferences(): void {
    this.onlyDifferences.update((v) => !v);
  }

  private shortName(detail: VehicleDetail): string {
    return `${detail.summary.brandName} ${detail.summary.modelName}`;
  }

  private dedupeCatalog(items: readonly VehicleCardSummary[]): VehicleCardSummary[] {
    const seen = new Set<string>();
    const result: VehicleCardSummary[] = [];
    for (const item of items) {
      const key = vehicleKey(item.brandSlug, item.generationSlug);
      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    }
    return result;
  }

  private buildNumericRow(
    id: string,
    label: string,
    values: readonly (number | null)[],
    mode: 'min' | 'max' | 'none',
    formatter: (value: number | null, index: number) => string,
    subtextFn?: (index: number) => string,
    badgeLabel?: string,
  ): CompareMetricRow {
    const winners = mode === 'none' ? new Set<number>() : this.findWinners(values, mode);
    const allEqual = this.areNumbersEqual(values);

    const cells: CompareMetricCell[] = values.map((val, idx) => ({
      text: formatter(val, idx),
      subtext: subtextFn ? subtextFn(idx) : undefined,
      isWinner: winners.has(idx),
      badge: winners.has(idx) ? badgeLabel : undefined,
    }));

    return { id, label, cells, allEqual };
  }

  private buildTierRow(list: readonly VehicleDetail[], tierRanks: readonly number[]): CompareMetricRow {
    const winners = this.findWinners(tierRanks, 'min');
    const allEqual = this.areNumbersEqual(tierRanks);

    return {
      id: 'maintenance-tier',
      label: 'Nível de manutenção',
      cells: list.map((v, idx) => ({
        text: formatMaintenanceTierLabel(v.summary.maintenanceTier),
        isWinner: winners.has(idx),
        pillClass: `tier-pill tier-pill--${v.summary.maintenanceTier.toLowerCase()}`,
      })),
      allEqual,
    };
  }

  private findNumericExtreme(
    values: readonly (number | null)[],
    mode: 'min' | 'max',
  ): number | null {
    const winners = this.findWinners(values, mode);
    if (winners.size === 0) {
      return null;
    }
    return winners.values().next().value ?? null;
  }

  private findWinners(
    values: readonly (number | null)[],
    mode: 'min' | 'max',
  ): Set<number> {
    const winners = new Set<number>();
    if (values.length < 2) {
      return winners;
    }

    const valid = values.filter((v): v is number => v !== null && !Number.isNaN(v));
    if (valid.length < 2) {
      return winners;
    }

    const min = Math.min(...valid);
    const max = Math.max(...valid);
    if (Math.abs(max - min) < 0.0001) {
      return winners;
    }

    const target = mode === 'min' ? min : max;
    values.forEach((v, idx) => {
      if (v !== null && !Number.isNaN(v) && Math.abs(v - target) < 0.0001) {
        winners.add(idx);
      }
    });

    return winners;
  }

  private areNumbersEqual(values: readonly (number | null)[]): boolean {
    if (values.length < 2) {
      return false;
    }
    const first = values[0];
    return values.every((v) => {
      if (v === null && first === null) {
        return true;
      }
      if (v === null || first === null) {
        return false;
      }
      return Math.abs(v - first) < 0.0001;
    });
  }

  private areStringsEqual(values: readonly string[]): boolean {
    if (values.length < 2) {
      return false;
    }
    const first = values[0].trim().toLowerCase();
    return values.every((v) => v.trim().toLowerCase() === first);
  }

  private updateSeo(list: readonly VehicleDetail[]): void {
    if (list.length >= 2) {
      const names = list.map((v) => `${v.summary.brandName} ${v.summary.modelName}`).join(' vs ');
      const param = serializeCompareParam(
        list.map((v) => ({
          brandSlug: v.summary.brandSlug,
          generationSlug: v.summary.generationSlug,
        })),
      );
      this.seo.updatePage({
        title: `${names}: comparar carros usados | ConfereCar`,
        description: `Compare ${names} lado a lado: preço FIPE, custo de manutenção, consumo real, peças e defeitos crônicos.`,
        canonicalUrl: `${this.appConfig.siteUrl}/comparar?carros=${encodeURIComponent(param)}`,
      });
      return;
    }

    this.seo.updatePage({
      title: 'Comparar carros usados lado a lado | ConfereCar',
      description:
        'Compare até 3 carros usados do Brasil lado a lado: Tabela FIPE, cesta de manutenção, consumo real, ficha técnica e defeitos crônicos.',
      canonicalUrl: `${this.appConfig.siteUrl}/comparar`,
    });
  }
}
