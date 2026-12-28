import { describe, expect, it } from 'vitest';
import { FipeHistoryPoint } from '../../models/vehicle-detail.model';
import { buildFipeHistorySummary, formatShortMonthYear } from './fipe-history-chart.util';

const SAMPLE_12M: FipeHistoryPoint[] = [
  { referenceMonth: 'janeiro de 2026', monthDate: '2026-01-01', fipePriceBrl: 52000, source: 'SEED_BACKFILL' },
  { referenceMonth: 'fevereiro de 2026', monthDate: '2026-02-01', fipePriceBrl: 51700, source: 'SEED_BACKFILL' },
  { referenceMonth: 'março de 2026', monthDate: '2026-03-01', fipePriceBrl: 51400, source: 'SEED_BACKFILL' },
  { referenceMonth: 'abril de 2026', monthDate: '2026-04-01', fipePriceBrl: 51100, source: 'SEED_BACKFILL' },
  { referenceMonth: 'maio de 2026', monthDate: '2026-05-01', fipePriceBrl: 50800, source: 'SEED_BACKFILL' },
  { referenceMonth: 'junho de 2026', monthDate: '2026-06-01', fipePriceBrl: 50500, source: 'SEED_BACKFILL' },
  { referenceMonth: 'julho de 2026', monthDate: '2026-07-01', fipePriceBrl: 50200, source: 'SEED_BACKFILL' },
  { referenceMonth: 'agosto de 2026', monthDate: '2026-08-01', fipePriceBrl: 49900, source: 'SEED_BACKFILL' },
  { referenceMonth: 'setembro de 2026', monthDate: '2026-09-01', fipePriceBrl: 49600, source: 'SEED_BACKFILL' },
  { referenceMonth: 'outubro de 2026', monthDate: '2026-10-01', fipePriceBrl: 49400, source: 'FIPE_API' },
  { referenceMonth: 'novembro de 2026', monthDate: '2026-11-01', fipePriceBrl: 49200, source: 'FIPE_API' },
  { referenceMonth: 'dezembro de 2026', monthDate: '2026-12-01', fipePriceBrl: 49000, source: 'FIPE_API' },
];

describe('fipe-history-chart.util', () => {
  it('formats short Portuguese month/year labels cleanly', () => {
    expect(formatShortMonthYear('2026-03-01', 'março de 2026')).toBe('mar/26');
    expect(formatShortMonthYear('2026-12-01', 'dezembro de 2026')).toBe('dez/26');
  });

  it('calculates 12-month depreciation delta, bounds, and SVG paths', () => {
    const summary = buildFipeHistorySummary(SAMPLE_12M, 12);
    expect(summary).not.toBeNull();
    expect(summary!.points.length).toBe(12);
    expect(summary!.deltaBrl).toBe(-3000);
    expect(summary!.deltaPct).toBeCloseTo((-3000 / 52000) * 100, 2);
    expect(summary!.minPoint.fipePriceBrl).toBe(49000);
    expect(summary!.maxPoint.fipePriceBrl).toBe(52000);
    expect(summary!.trendTone).toBe('moderate');
    expect(summary!.hasSeedData).toBe(true);
    expect(summary!.hasApiData).toBe(true);
    expect(summary!.linePath.startsWith('M ')).toBe(true);
    expect(summary!.areaPath.endsWith(' Z')).toBe(true);
    expect(summary!.yTicks.length).toBe(3);
  });

  it('slices to last 6 months and returns null when fewer than 2 points', () => {
    const six = buildFipeHistorySummary(SAMPLE_12M, 6);
    expect(six?.points.length).toBe(6);
    expect(six?.points[0].monthDate).toBe('2026-07-01');
    expect(buildFipeHistorySummary(SAMPLE_12M.slice(0, 1), 12)).toBeNull();
  });
});
