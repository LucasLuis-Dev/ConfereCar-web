import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import {
  parseCompareParam,
  serializeCompareParam,
} from '../../features/compare/models/compare.model';
import { CompareStateService } from './compare-state.service';
import { StorageService } from './storage.service';

describe('CompareStateService', () => {
  const createService = (initial: unknown = null) => {
    const storageMock = {
      getJson: vi.fn().mockReturnValue(initial),
      setJson: vi.fn(),
      remove: vi.fn(),
    };

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [CompareStateService, { provide: StorageService, useValue: storageMock }],
    });

    return {
      service: TestBed.inject(CompareStateService),
      storageMock,
    };
  };

  it('adds, toggles, caps at 3 vehicles, replaces, removes and clears', () => {
    const { service, storageMock } = createService([]);

    expect(
      service.add({ brandSlug: 'toyota', generationSlug: 'corolla-2-0-xei-2013', modelName: 'Corolla' }),
    ).toBe(true);
    expect(
      service.add({ brandSlug: 'honda', generationSlug: 'civic-2-0-lxr-2015', modelName: 'Civic' }),
    ).toBe(true);
    expect(
      service.add({ brandSlug: 'chevrolet', generationSlug: 'onix-1-0-spe4-2017', modelName: 'Onix' }),
    ).toBe(true);

    expect(service.count()).toBe(3);
    expect(service.isFull()).toBe(true);

    expect(
      service.add({ brandSlug: 'hyundai', generationSlug: 'hb20-1-0-kappa-2015', modelName: 'HB20' }),
    ).toBe(false);
    expect(service.count()).toBe(3);
    expect(service.limitNotice()).toContain('3 carros');

    service.replaceAt(2, {
      brandSlug: 'hyundai',
      generationSlug: 'hb20-1-0-kappa-2015',
      modelName: 'HB20',
    });
    expect(service.isSelected('hyundai', 'hb20-1-0-kappa-2015')).toBe(true);
    expect(service.isSelected('chevrolet', 'onix-1-0-spe4-2017')).toBe(false);

    service.toggle({ brandSlug: 'honda', generationSlug: 'civic-2-0-lxr-2015' });
    expect(service.count()).toBe(2);

    service.clear();
    expect(service.count()).toBe(0);
    expect(storageMock.remove).toHaveBeenCalledWith('conferecar:compare:v1');
  });

  it('serializes and parses ?carros= params safely with deduplication and cap', () => {
    const parsed = parseCompareParam(
      'toyota/corolla-2-0-xei-2013,invalid,toyota/corolla-2-0-xei-2013,honda/civic-2-0-lxr-2015,fiat/uno-mille-1-0-fire-2011,chevrolet/celta-1-0-vhce-2011',
    );
    expect(parsed.length).toBe(3);
    expect(serializeCompareParam(parsed)).toBe(
      'toyota/corolla-2-0-xei-2013,honda/civic-2-0-lxr-2015,fiat/uno-mille-1-0-fire-2011',
    );
  });
});
