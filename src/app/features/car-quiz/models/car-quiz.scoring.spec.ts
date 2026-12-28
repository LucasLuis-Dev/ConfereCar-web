import { describe, expect, it } from 'vitest';
import { VehicleCardSummary } from '../../catalog/models/catalog.model';
import { recommendVehicles } from './car-quiz.scoring';

function makeCar(overrides: Partial<VehicleCardSummary>): VehicleCardSummary {
  return {
    id: overrides.id ?? 'id-1',
    brandName: overrides.brandName ?? 'Fiat',
    brandSlug: overrides.brandSlug ?? 'fiat',
    modelName: overrides.modelName ?? 'Uno',
    generationSlug: overrides.generationSlug ?? 'uno-1',
    displayName: overrides.displayName ?? 'Uno 1.0 Fire (2010–2013)',
    engineCode: overrides.engineCode ?? 'Fire',
    yearStart: overrides.yearStart ?? 2010,
    yearEnd: overrides.yearEnd ?? 2013,
    transmission: overrides.transmission ?? 'MANUAL',
    fipePriceBrl: overrides.fipePriceBrl ?? 24000,
    fipeReferenceMonth: 'dezembro de 2026',
    fipeReferenceYear: 2012,
    maintenanceBasketBrl: overrides.maintenanceBasketBrl ?? 1900,
    maintenanceTier: overrides.maintenanceTier ?? 'LOW',
    ownerRating: overrides.ownerRating ?? 8.5,
    usageProfiles: overrides.usageProfiles ?? ['PRIMEIRO_CARRO', 'URBANO'],
    thumbnailUrl: null,
  };
}

describe('recommendVehicles', () => {
  it('returns 3 distinct models prioritizing budget, usage, maintenance, and avoiding automated traps', () => {
    const catalog: VehicleCardSummary[] = [
      makeCar({ id: '1', brandSlug: 'fiat', brandName: 'Fiat', modelName: 'Uno', generationSlug: 'uno-1', fipePriceBrl: 25000 }),
      makeCar({ id: '2', brandSlug: 'fiat', brandName: 'Fiat', modelName: 'Uno', generationSlug: 'uno-2', fipePriceBrl: 26000, ownerRating: 9.0 }),
      makeCar({ id: '3', brandSlug: 'chevrolet', brandName: 'Chevrolet', modelName: 'Celta', generationSlug: 'celta-1', fipePriceBrl: 24500 }),
      makeCar({ id: '4', brandSlug: 'renault', brandName: 'Renault', modelName: 'Sandero', generationSlug: 'sandero-1', fipePriceBrl: 28000 }),
      makeCar({ id: '5', brandSlug: 'fiat', brandName: 'Fiat', modelName: 'Punto', generationSlug: 'punto-dualogic', transmission: 'AUTOMATED', fipePriceBrl: 29000, maintenanceTier: 'HIGH' }),
    ];

    const result = recommendVehicles(catalog, {
      budgetId: '23k-35k',
      transmission: 'MANUAL',
      usage: 'PRIMEIRO_CARRO',
      maintenance: 'LOW',
    });

    expect(result.length).toBe(3);
    const modelKeys = result.map((r) => `${r.vehicle.brandSlug}:${r.vehicle.modelName}`);
    expect(new Set(modelKeys).size).toBe(3);
    expect(result.some((r) => r.vehicle.transmission === 'AUTOMATED')).toBe(false);
    expect(result[0].reasons.length).toBeGreaterThanOrEqual(2);
    expect(result[0].estimatedReserveLeftBrl).toBeGreaterThan(0);
  });

  it('prefers automatic/CVT sedans or SUVs for comfort-focused higher budgets', () => {
    const catalog: VehicleCardSummary[] = [
      makeCar({ id: '1', brandSlug: 'toyota', brandName: 'Toyota', modelName: 'Corolla', generationSlug: 'corolla-1', transmission: 'AUTOMATIC', fipePriceBrl: 61000, maintenanceTier: 'MEDIUM', usageProfiles: ['FAMILIA', 'ESTRADA'], ownerRating: 9.2 }),
      makeCar({ id: '2', brandSlug: 'honda', brandName: 'Honda', modelName: 'Civic', generationSlug: 'civic-1', transmission: 'AUTOMATIC', fipePriceBrl: 62000, maintenanceTier: 'MEDIUM', usageProfiles: ['FAMILIA', 'ESTRADA'], ownerRating: 9.0 }),
      makeCar({ id: '3', brandSlug: 'honda', brandName: 'Honda', modelName: 'HR-V', generationSlug: 'hrv-1', transmission: 'CVT', fipePriceBrl: 69000, maintenanceTier: 'MEDIUM', usageProfiles: ['FAMILIA', 'URBANO'], ownerRating: 8.8 }),
      makeCar({ id: '4', brandSlug: 'ford', brandName: 'Ford', modelName: 'Fiesta', generationSlug: 'fiesta-ps', transmission: 'AUTOMATED', fipePriceBrl: 52000, maintenanceTier: 'HIGH', usageProfiles: ['URBANO'] }),
    ];

    const result = recommendVehicles(catalog, {
      budgetId: '50k-70k',
      transmission: 'AUTO_CVT',
      usage: 'FAMILIA',
      maintenance: 'MEDIUM',
    });

    expect(result[0].vehicle.modelName).toBe('Corolla');
    expect(result[1].vehicle.modelName).toBe('Civic');
    expect(result.some((r) => r.vehicle.generationSlug === 'fiesta-ps')).toBe(false);
  });
});
