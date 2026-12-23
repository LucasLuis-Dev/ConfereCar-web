import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { StorageService } from '../../../core/services/storage.service';
import { VehicleChecklist } from '../models/checklist.model';
import { ChecklistApiService } from '../services/checklist-api.service';
import { ChecklistFacade } from './checklist.facade';

describe('ChecklistFacade', () => {
  const sampleChecklist: VehicleChecklist = {
    brandSlug: 'renault',
    generationSlug: 'sandero-1-0-16v-2012',
    displayName: 'Sandero 1.0 16V D4D (2011–2014)',
    items: [
      {
        id: 'item-1',
        category: 'MOTOR_VAZAMENTOS',
        title: 'Inspecionar tampa de válvulas',
        inspectionInstruction: 'Verificar vazamentos de óleo',
        priority: 'ESSENTIAL',
        displayOrder: 1,
      },
      {
        id: 'item-2',
        category: 'ELETRICA',
        title: 'Testar chave de seta',
        inspectionInstruction: 'Acionar faróis e setas',
        priority: 'RECOMMENDED',
        displayOrder: 2,
      },
    ],
  };

  it('loads checklist, groups by category, tracks progress and persists toggles', () => {
    const apiMock = { getChecklist: vi.fn().mockReturnValue(of(sampleChecklist)) };
    const storageMock = {
      getJson: vi.fn().mockReturnValue(['item-1']),
      setJson: vi.fn(),
      remove: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ChecklistFacade,
        { provide: ChecklistApiService, useValue: apiMock },
        { provide: StorageService, useValue: storageMock },
      ],
    });

    const facade = TestBed.inject(ChecklistFacade);
    facade.load('renault', 'sandero-1-0-16v-2012');

    expect(facade.groups().length).toBe(2);
    expect(facade.checkedCount()).toBe(1);
    expect(facade.progressPercent()).toBe(50);

    facade.toggleItem('item-2');
    expect(facade.checkedCount()).toBe(2);
    expect(facade.progressPercent()).toBe(100);
    expect(storageMock.setJson).toHaveBeenCalledWith(
      'conferecar:checklist:renault:sandero-1-0-16v-2012',
      ['item-1', 'item-2'],
    );

    facade.resetProgress();
    expect(facade.checkedCount()).toBe(0);
    expect(storageMock.remove).toHaveBeenCalledWith(
      'conferecar:checklist:renault:sandero-1-0-16v-2012',
    );
  });
});
