export interface CompareVehicleRef {
  readonly brandSlug: string;
  readonly generationSlug: string;
  readonly brandName?: string;
  readonly modelName?: string;
  readonly displayName?: string;
  readonly thumbnailUrl?: string | null;
  readonly fipePriceBrl?: number | null;
}

export interface PopularComparisonItem {
  readonly brandSlug: string;
  readonly generationSlug: string;
  readonly shortLabel: string;
}

export interface PopularComparison {
  readonly id: string;
  readonly category: string;
  readonly title: string;
  readonly subtitle: string;
  readonly vehicles: readonly PopularComparisonItem[];
}

export interface CompareHighlight {
  readonly label: string;
  readonly winnerName: string;
  readonly detail: string;
  readonly tone: 'primary' | 'blue' | 'amber';
}

export interface CompareMetricCell {
  readonly text: string;
  readonly subtext?: string;
  readonly isWinner?: boolean;
  readonly badge?: string;
  readonly pillClass?: string;
}

export interface CompareMetricRow {
  readonly id: string;
  readonly label: string;
  readonly cells: readonly CompareMetricCell[];
  readonly allEqual: boolean;
}

export interface ComparePartCell {
  readonly priceText: string;
  readonly partName: string;
  readonly isWinner: boolean;
}

export interface ComparePartRow {
  readonly category: string;
  readonly label: string;
  readonly cells: readonly ComparePartCell[];
  readonly allEqual: boolean;
}

export const MAX_COMPARE_VEHICLES = 3;

export const COMPARE_PART_CATEGORIES: readonly {
  readonly category: string;
  readonly label: string;
}[] = [
  { category: 'FILTROS', label: 'Kit de filtros' },
  { category: 'VELAS', label: 'Velas de ignição' },
  { category: 'PASTILHAS_FREIO', label: 'Pastilhas de freio' },
  { category: 'AMORTECEDORES', label: 'Amortecedores' },
  { category: 'KIT_EMBREAGEM', label: 'Embreagem / Fluido câmbio' },
  { category: 'CORREIAS', label: 'Correias e tensor' },
];

export const POPULAR_COMPARISONS: readonly PopularComparison[] = [
  {
    id: 'sedas-medios',
    category: 'Sedãs médios',
    title: 'Corolla 2.0 vs Civic 2.0',
    subtitle: 'Os dois maiores clássicos da categoria frente a frente em preço, peças e defeitos.',
    vehicles: [
      { brandSlug: 'toyota', generationSlug: 'corolla-2-0-xei-2013', shortLabel: 'Corolla XEi 2013' },
      { brandSlug: 'honda', generationSlug: 'civic-2-0-lxr-2015', shortLabel: 'Civic LXR 2015' },
    ],
  },
  {
    id: 'hatches-seminovos',
    category: 'Hatches seminovos',
    title: 'Onix vs HB20 vs Gol EA211',
    subtitle: 'Os três compactos mais negociados no Brasil comparados em custo e consumo.',
    vehicles: [
      { brandSlug: 'chevrolet', generationSlug: 'onix-1-0-spe4-2017', shortLabel: 'Onix 1.0 2017' },
      { brandSlug: 'hyundai', generationSlug: 'hb20-1-0-kappa-2015', shortLabel: 'HB20 1.0 2015' },
      { brandSlug: 'volkswagen', generationSlug: 'gol-1-0-ea211-2020', shortLabel: 'Gol EA211 2020' },
    ],
  },
  {
    id: 'primeiro-carro',
    category: 'Primeiro carro',
    title: 'Uno Mille vs Celta vs Palio Fire',
    subtitle: 'Opções simples de manter para quem busca economia no dia a dia.',
    vehicles: [
      { brandSlug: 'fiat', generationSlug: 'uno-mille-1-0-fire-2011', shortLabel: 'Uno Mille 2011' },
      { brandSlug: 'chevrolet', generationSlug: 'celta-1-0-vhce-2011', shortLabel: 'Celta 1.0 2011' },
      { brandSlug: 'fiat', generationSlug: 'palio-fire-1-0-2012', shortLabel: 'Palio Fire 2012' },
    ],
  },
  {
    id: 'gol-motores',
    category: 'Mesmo modelo, motores diferentes',
    title: 'Gol 1.0 EA111 vs Gol 1.0 EA211',
    subtitle: 'Veja o que muda em consumo, manutenção e problemas crônicos entre os motores.',
    vehicles: [
      { brandSlug: 'volkswagen', generationSlug: 'gol-1-0-ea111-2014', shortLabel: 'Gol EA111 2014' },
      { brandSlug: 'volkswagen', generationSlug: 'gol-1-0-ea211-2020', shortLabel: 'Gol EA211 2020' },
    ],
  },
  {
    id: 'suvs-compactos',
    category: 'SUVs compactos',
    title: 'HR-V vs Creta vs Kicks',
    subtitle: 'Compare porta-malas, cesta de manutenção, consumo real e câmbio.',
    vehicles: [
      { brandSlug: 'honda', generationSlug: 'hrv-1-8-cvt-2017', shortLabel: 'HR-V 1.8 2017' },
      { brandSlug: 'hyundai', generationSlug: 'creta-1-6-at-2018', shortLabel: 'Creta 1.6 2018' },
      { brandSlug: 'nissan', generationSlug: 'kicks-1-6-cvt-2018', shortLabel: 'Kicks 1.6 2018' },
    ],
  },
  {
    id: 'ate-15-mil',
    category: 'Até R$ 15 mil',
    title: 'Uno Fire vs Celta Life vs Palio 2003',
    subtitle: 'Carros acessíveis de manutenção barata para começar sem comprometer o bolso.',
    vehicles: [
      { brandSlug: 'fiat', generationSlug: 'uno-mille-fire-2004', shortLabel: 'Uno Fire 2004' },
      { brandSlug: 'chevrolet', generationSlug: 'celta-life-1-0-2004', shortLabel: 'Celta Life 2004' },
      { brandSlug: 'fiat', generationSlug: 'palio-fire-1-0-2003', shortLabel: 'Palio Fire 2003' },
    ],
  },
];

const SLUG_PAIR_REGEX = /^[a-z0-9-]+\/[a-z0-9-]+$/;

export function vehicleKey(brandSlug: string, generationSlug: string): string {
  return `${brandSlug}/${generationSlug}`;
}

export function serializeCompareParam(refs: readonly CompareVehicleRef[]): string {
  return refs
    .slice(0, MAX_COMPARE_VEHICLES)
    .map((ref) => vehicleKey(ref.brandSlug, ref.generationSlug))
    .join(',');
}

export function parseCompareParam(raw: string | null | undefined): CompareVehicleRef[] {
  if (!raw) {
    return [];
  }

  const seen = new Set<string>();
  const result: CompareVehicleRef[] = [];

  for (const chunk of raw.split(',')) {
    const trimmed = chunk.trim().toLowerCase();
    if (!SLUG_PAIR_REGEX.test(trimmed) || seen.has(trimmed)) {
      continue;
    }

    const [brandSlug, generationSlug] = trimmed.split('/');
    seen.add(trimmed);
    result.push({ brandSlug, generationSlug });

    if (result.length >= MAX_COMPARE_VEHICLES) {
      break;
    }
  }

  return result;
}

export function getShortVehicleName(brandName?: string, modelName?: string, fallbackSlug?: string): string {
  if (brandName && modelName) {
    return `${brandName} ${modelName}`;
  }
  if (modelName) {
    return modelName;
  }
  return fallbackSlug ?? 'Veículo';
}

export function getVersionSubtitle(
  displayName: string,
  modelName: string,
  engineCode: string | null,
): string {
  const clean = displayName.replace(/\s*\(\d{4}[–-]\d{4}\)\s*$/, '').trim();
  const stripped = clean.startsWith(modelName) ? clean.slice(modelName.length).trim() : clean;
  if (stripped && engineCode && !stripped.toLowerCase().includes(engineCode.toLowerCase())) {
    return `${stripped} · ${engineCode}`;
  }
  return stripped || (engineCode ? `Motor ${engineCode}` : '');
}
