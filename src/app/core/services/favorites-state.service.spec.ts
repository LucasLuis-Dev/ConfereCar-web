import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { VehicleCardSummary } from '../../features/catalog/models/catalog.model';
import { FavoritesStateService } from './favorites-state.service';
import { StorageService } from './storage.service';

const makeVehicle = (brandSlug: string, generationSlug: string, id: string): VehicleCardSummary => ({
  id,
  brandName: brandSlug.toUpperCase(),
  brandSlug,
  modelName: generationSlug,
  generationSlug,
  displayName: `${generationSlug} 1.0`,
  engineCode: 'EA111',
  yearStart: 2014,
  yearEnd: 2018,
  transmission: 'MANUAL',
  fipePriceBrl: 38000,
  maintenanceBasketBrl: 2400,
  maintenanceTier: 'LOW',
  ownerRating: 4.5,
  usageProfiles: ['URBANO'],
  thumbnailUrl: null,
});

describe('FavoritesStateService', () => {
  const createService = (initial: unknown = null) => {
    const storageMock = {
      getJson: vi.fn().mockReturnValue(initial),
      setJson: vi.fn(),
      remove: vi.fn(),
    };

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [FavoritesStateService, { provide: StorageService, useValue: storageMock }],
    });

    return {
      service: TestBed.inject(FavoritesStateService),
      storageMock,
    };
  };

  it('toggles vehicles in and out of favorites and persists to storage', () => {
    const { service, storageMock } = createService([]);
    const corolla = makeVehicle('toyota', 'corolla-2-0-xei-2013', 'v1');
    const civic = makeVehicle('honda', 'civic-2-0-lxr-2015', 'v2');

    expect(service.count()).toBe(0);
    expect(service.isFavorite(corolla.brandSlug, corolla.generationSlug)).toBe(false);

    expect(service.toggle(corolla)).toBe(true);
    expect(service.count()).toBe(1);
    expect(service.isFavorite(corolla.brandSlug, corolla.generationSlug)).toBe(true);
    expect(storageMock.setJson).toHaveBeenCalledWith('conferecar:favorites:v1', [corolla]);

    expect(service.toggle(civic)).toBe(true);
    expect(service.items()[0].id).toBe('v2');
    expect(service.count()).toBe(2);

    expect(service.toggle(corolla)).toBe(false);
    expect(service.isFavorite(corolla.brandSlug, corolla.generationSlug)).toBe(false);
    expect(service.count()).toBe(1);

    service.clear();
    expect(service.count()).toBe(0);
    expect(storageMock.remove).toHaveBeenCalledWith('conferecar:favorites:v1');
  });

  it('deduplicates invalid or duplicate entries loaded from storage', () => {
    const corolla = makeVehicle('toyota', 'corolla-2-0-xei-2013', 'v1');
    const { service } = createService([corolla, corolla, { bad: true }, null]);
    expect(service.count()).toBe(1);
    expect(service.isFavorite('toyota', 'corolla-2-0-xei-2013')).toBe(true);
  });
});
