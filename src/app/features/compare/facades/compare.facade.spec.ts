import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CompareStateService } from '../../../core/services/compare-state.service';
import { SeoService } from '../../../core/services/seo.service';
import { StorageService } from '../../../core/services/storage.service';
import { CatalogApiService } from '../../catalog/services/catalog-api.service';
import { VehicleDetail } from '../../vehicle-detail/models/vehicle-detail.model';
import { VehicleDetailApiService } from '../../vehicle-detail/services/vehicle-detail-api.service';
import { CompareFacade } from './compare.facade';

function makeDetail(overrides: {
  id: string;
  brandSlug: string;
  brandName: string;
  modelName: string;
  generationSlug: string;
  fipe: number;
  basket: number;
  urbanKmL: number;
  timing: 'TIMING_CHAIN' | 'TIMING_BELT';
  highDefects: number;
}): VehicleDetail {
  return {
    summary: {
      id: overrides.id,
      brandName: overrides.brandName,
      brandSlug: overrides.brandSlug,
      modelName: overrides.modelName,
      generationSlug: overrides.generationSlug,
      displayName: `${overrides.modelName} 1.0 (2015–2018)`,
      engineCode: 'ENG',
      yearStart: 2015,
      yearEnd: 2018,
      transmission: 'MANUAL',
      fipePriceBrl: overrides.fipe,
      fipeReferenceMonth: 'dezembro de 2026',
      fipeReferenceYear: 2016,
      maintenanceBasketBrl: overrides.basket,
      maintenanceTier: 'LOW',
      ownerRating: 4.5,
      usageProfiles: ['URBANO'],
      thumbnailUrl: null,
    },
    specs: {
      displacementCc: 999,
      powerHp: 80,
      torqueKgfm: 10.2,
      fuelType: 'FLEX',
      timingType: overrides.timing,
      trunkCapacityLiters: 280,
    },
    realConsumption: {
      urbanKmL: overrides.urbanKmL,
      highwayKmL: 14.5,
      notes: null,
    },
    pros: ['Econômico'],
    cons: ['Simples'],
    chronicDefects: Array.from({ length: overrides.highDefects }, (_, idx) => ({
      id: `${overrides.id}-d-${idx}`,
      title: `Defeito ${idx + 1}`,
      description: 'Desc',
      severity: 'HIGH' as const,
      recurrenceScore: 0.7,
      estimatedRepairCostBrl: 900,
      sourceCount: 3,
    })),
    maintenanceBasket: {
      totalMedianBrl: overrides.basket,
      collectedAt: '2026-12-01',
      staleData: false,
      items: [
        {
          partCategory: 'FILTROS',
          partName: 'Kit filtros',
          medianPriceBrl: overrides.basket === 2000 ? 150 : 210,
          sampleSize: 5,
          trustedBrands: ['Bosch'],
        },
      ],
    },
    fipeReference: {
      fipeCode: '000001-1',
      referenceMonth: 'dezembro de 2026',
      fipePriceBrl: overrides.fipe,
      recommendedCashMinBrl: overrides.fipe - 3000,
      recommendedCashMaxBrl: overrides.fipe,
      updatedAt: null,
    },
    checklistItems: [],
    reviewConsensus: null,
    ownerReviews: [],
    reviewVideos: [],
    updatedAt: '2026-12-01',
  };
}

describe('CompareFacade', () => {
  it('computes objective winners and filters identical rows when onlyDifferences is active', () => {
    const carA = makeDetail({
      id: 'a',
      brandSlug: 'fiat',
      brandName: 'Fiat',
      modelName: 'Uno',
      generationSlug: 'uno-1',
      fipe: 25000,
      basket: 2000,
      urbanKmL: 13.0,
      timing: 'TIMING_BELT',
      highDefects: 0,
    });
    const carB = makeDetail({
      id: 'b',
      brandSlug: 'toyota',
      brandName: 'Toyota',
      modelName: 'Corolla',
      generationSlug: 'corolla-1',
      fipe: 60000,
      basket: 4000,
      urbanKmL: 10.5,
      timing: 'TIMING_CHAIN',
      highDefects: 2,
    });

    const detailApiMock = {
      getDetail: vi.fn((brand: string, gen: string) =>
        of(brand === 'fiat' && gen === 'uno-1' ? carA : carB),
      ),
    };
    const seoMock = { updatePage: vi.fn() };
    const storageMock = { getJson: vi.fn().mockReturnValue([]), setJson: vi.fn(), remove: vi.fn() };
    const catalogApiMock = { searchVehicles: vi.fn().mockReturnValue(of({ content: [], page: 0, size: 100, totalElements: 0, totalPages: 1 })) };

    TestBed.configureTestingModule({
      providers: [
        CompareFacade,
        CompareStateService,
        { provide: VehicleDetailApiService, useValue: detailApiMock },
        { provide: CatalogApiService, useValue: catalogApiMock },
        { provide: SeoService, useValue: seoMock },
        { provide: StorageService, useValue: storageMock },
      ],
    });

    const facade = TestBed.inject(CompareFacade);
    facade.loadFromRefs([
      { brandSlug: 'fiat', generationSlug: 'uno-1' },
      { brandSlug: 'toyota', generationSlug: 'corolla-1' },
    ]);

    expect(facade.vehicles().length).toBe(2);
    expect(facade.highlights().length).toBe(4);
    expect(facade.highlights()[0].winnerName).toBe('Fiat Uno');
    expect(facade.bestSevereDefectCount()).toBe(0);

    const totalSpecRows = facade.visibleSpecRows().length;
    facade.toggleOnlyDifferences();
    expect(facade.visibleSpecRows().length).toBeLessThan(totalSpecRows);
    expect(facade.visibleSpecRows().some((r) => r.id === 'timing')).toBe(true);
    expect(facade.visibleSpecRows().some((r) => r.id === 'transmission')).toBe(false);
    expect(seoMock.updatePage).toHaveBeenCalled();
  });
});
