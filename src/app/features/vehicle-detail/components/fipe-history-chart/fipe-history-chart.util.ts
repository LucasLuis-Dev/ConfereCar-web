import { FipeHistoryPoint } from '../../models/vehicle-detail.model';

export type FipePeriodOption = 6 | 12;

export type FipeTrendTone = 'positive' | 'stable' | 'moderate' | 'steep';

export interface PlottedFipePoint {
  readonly index: number;
  readonly x: number;
  readonly y: number;
  readonly shortLabel: string;
  readonly referenceMonth: string;
  readonly monthDate: string;
  readonly fipePriceBrl: number;
  readonly source: string;
  readonly deltaFromStartBrl: number;
  readonly deltaFromStartPct: number;
}

export interface FipeChartTick {
  readonly y: number;
  readonly value: number;
  readonly label: string;
}

export interface FipeHistorySummary {
  readonly points: readonly PlottedFipePoint[];
  readonly deltaBrl: number;
  readonly deltaPct: number;
  readonly annualizedPct: number;
  readonly monthlyAvgBrl: number;
  readonly minPoint: FipeHistoryPoint;
  readonly maxPoint: FipeHistoryPoint;
  readonly trendTone: FipeTrendTone;
  readonly trendLabel: string;
  readonly hasSeedData: boolean;
  readonly hasApiData: boolean;
  readonly linePath: string;
  readonly areaPath: string;
  readonly yTicks: readonly FipeChartTick[];
  readonly viewBoxWidth: number;
  readonly viewBoxHeight: number;
  readonly baselineY: number;
}

const SHORT_MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

const VIEW_WIDTH = 640;
const VIEW_HEIGHT = 220;
const PAD_LEFT = 64;
const PAD_RIGHT = 20;
const PAD_TOP = 18;
const PAD_BOTTOM = 36;

export function formatShortMonthYear(monthDate: string, referenceMonth?: string): string {
  const isoMatch = /^(\d{4})-(\d{2})/.exec(monthDate);
  if (isoMatch) {
    const yearShort = isoMatch[1].slice(-2);
    const monthIndex = Number(isoMatch[2]) - 1;
    if (monthIndex >= 0 && monthIndex < 12) {
      return `${SHORT_MONTHS[monthIndex]}/${yearShort}`;
    }
  }
  if (referenceMonth) {
    const parts = referenceMonth.toLowerCase().trim().split(/\s+de\s+|\s*\/\s*/);
    if (parts.length >= 2) {
      return `${parts[0].slice(0, 3)}/${parts[1].slice(-2)}`;
    }
  }
  return monthDate;
}

function formatAxisK(value: number): string {
  if (value >= 1000) {
    const thousands = value / 1000;
    const formatted =
      thousands >= 100 || Number.isInteger(Math.round(thousands * 10) / 10)
        ? Math.round(thousands).toString()
        : thousands.toFixed(1).replace('.', ',');
    return `R$ ${formatted}k`;
  }
  return `R$ ${Math.round(value)}`;
}

export function buildFipeHistorySummary(
  history: readonly FipeHistoryPoint[],
  periodMonths: FipePeriodOption,
): FipeHistorySummary | null {
  if (!history || history.length < 2) {
    return null;
  }

  const sorted = [...history].sort((a, b) => a.monthDate.localeCompare(b.monthDate));
  const sliced = sorted.slice(-periodMonths);
  if (sliced.length < 2) {
    return null;
  }

  const startPrice = sliced[0].fipePriceBrl;
  const endPrice = sliced[sliced.length - 1].fipePriceBrl;
  const deltaBrl = endPrice - startPrice;
  const deltaPct = startPrice > 0 ? (deltaBrl / startPrice) * 100 : 0;
  const intervals = Math.max(1, sliced.length - 1);
  const monthlyAvgBrl = deltaBrl / intervals;
  const annualizedPct =
    startPrice > 0 ? (Math.pow(endPrice / startPrice, 12 / intervals) - 1) * 100 : 0;

  let minPoint = sliced[0];
  let maxPoint = sliced[0];
  for (const point of sliced) {
    if (point.fipePriceBrl < minPoint.fipePriceBrl) minPoint = point;
    if (point.fipePriceBrl > maxPoint.fipePriceBrl) maxPoint = point;
  }

  const { tone, label } = classifyTrend(annualizedPct);

  const rawRange = maxPoint.fipePriceBrl - minPoint.fipePriceBrl;
  const padValue = rawRange > 0 ? rawRange * 0.2 : Math.max(500, endPrice * 0.03);
  const yMin = Math.max(0, minPoint.fipePriceBrl - padValue);
  const yMax = maxPoint.fipePriceBrl + padValue;
  const ySpan = Math.max(1, yMax - yMin);

  const plotW = VIEW_WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotH = VIEW_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const baselineY = PAD_TOP + plotH;

  const plottedPoints: PlottedFipePoint[] = sliced.map((point, index) => {
    const x = PAD_LEFT + (plotW * index) / (sliced.length - 1);
    const y = PAD_TOP + plotH - ((point.fipePriceBrl - yMin) / ySpan) * plotH;
    const pDeltaBrl = point.fipePriceBrl - startPrice;
    const pDeltaPct = startPrice > 0 ? (pDeltaBrl / startPrice) * 100 : 0;
    return {
      index,
      x: round2(x),
      y: round2(y),
      shortLabel: formatShortMonthYear(point.monthDate, point.referenceMonth),
      referenceMonth: point.referenceMonth,
      monthDate: point.monthDate,
      fipePriceBrl: point.fipePriceBrl,
      source: point.source,
      deltaFromStartBrl: pDeltaBrl,
      deltaFromStartPct: pDeltaPct,
    };
  });

  const linePath = plottedPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  const first = plottedPoints[0];
  const last = plottedPoints[plottedPoints.length - 1];
  const areaPath = `${linePath} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;

  const yTicks: FipeChartTick[] = [0, 0.5, 1].map((ratio) => {
    const value = yMin + ySpan * ratio;
    const y = PAD_TOP + plotH - plotH * ratio;
    return {
      y: round2(y),
      value,
      label: formatAxisK(value),
    };
  });

  return {
    points: plottedPoints,
    deltaBrl,
    deltaPct,
    annualizedPct,
    monthlyAvgBrl,
    minPoint,
    maxPoint,
    trendTone: tone,
    trendLabel: label,
    hasSeedData: sliced.some((p) => p.source === 'SEED_BACKFILL'),
    hasApiData: sliced.some((p) => p.source === 'FIPE_API'),
    linePath,
    areaPath,
    yTicks,
    viewBoxWidth: VIEW_WIDTH,
    viewBoxHeight: VIEW_HEIGHT,
    baselineY,
  };
}

function classifyTrend(annualizedPct: number): { tone: FipeTrendTone; label: string } {
  if (annualizedPct > 1.5) {
    return { tone: 'positive', label: 'Valorização no período' };
  }
  if (annualizedPct >= -3.5) {
    return { tone: 'stable', label: 'Baixa desvalorização' };
  }
  if (annualizedPct >= -7.5) {
    return { tone: 'moderate', label: 'Desvalorização moderada' };
  }
  return { tone: 'steep', label: 'Desvalorização acentuada' };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
