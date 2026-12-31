import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  const createService = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [ToastService] });
    return TestBed.inject(ToastService);
  };

  it('shows a toast with default success tone and dismisses it', () => {
    const service = createService();
    expect(service.current()).toBeNull();

    service.show('Salvo nos favoritos', undefined, 0);
    const first = service.current();
    expect(first).not.toBeNull();
    expect(first?.text).toBe('Salvo nos favoritos');
    expect(first?.tone).toBe('success');

    service.dismiss();
    expect(service.current()).toBeNull();
  });

  it('replaces an active toast with a new one and increments id', () => {
    const service = createService();

    service.show('Primeiro aviso', 'info', 0);
    const firstId = service.current()?.id ?? 0;

    service.show('Segundo aviso', 'warning', 0);
    const second = service.current();
    expect(second?.id).toBeGreaterThan(firstId);
    expect(second?.text).toBe('Segundo aviso');
    expect(second?.tone).toBe('warning');
  });
});
