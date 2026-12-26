import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import {
  formatShortFipeMonth,
  formatTransmissionLabel,
  formatUsageProfileLabel,
  toWebpUrl,
} from '../../../../core/utils/formatters.util';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import {
  CustomSelectComponent,
  SelectOption,
} from '../../../../shared/components/atoms/custom-select/custom-select.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { TransmissionType, UsageProfile } from '../../../../shared/models/vehicle-enums.model';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { AboutOriginComponent } from '../../components/about-origin/about-origin.component';
import { EnthusiastChannelsComponent } from '../../components/enthusiast-channels/enthusiast-channels.component';
import { VehicleCardComponent } from '../../components/vehicle-card/vehicle-card.component';
import { VehicleFiltersComponent } from '../../components/vehicle-filters/vehicle-filters.component';
import { CatalogFacade } from '../../facades/catalog.facade';
import { VehicleCardSummary, VehicleSearchParams } from '../../models/catalog.model';

interface BudgetPreset {
  readonly id: string;
  readonly label: string;
  readonly minPrice?: number;
  readonly maxPrice?: number;
}

interface ProfileItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly filters: Partial<VehicleSearchParams>;
}

interface ShowcaseCard {
  readonly id: string;
  readonly title: string;
  readonly version: string;
  readonly fipePriceBrl: number | null;
  readonly fipeReferenceYear: number | null;
  readonly fipeReferenceMonth: string;
  readonly thumbnailUrl: string;
  readonly brandSlug: string;
  readonly generationSlug: string;
}

interface ActiveFilterChip {
  readonly key: string;
  readonly label: string;
}

const FALLBACK_SHOWCASE: readonly ShowcaseCard[] = [
  {
    id: 'fallback-corolla',
    title: 'Toyota Corolla',
    version: 'XEi 2.0 16V AT',
    fipePriceBrl: 64500,
    fipeReferenceYear: 2013,
    fipeReferenceMonth: 'dez/2026',
    thumbnailUrl: '/images/cars/corolla-2-0-xei-2013.jpg',
    brandSlug: 'toyota',
    generationSlug: 'corolla-2-0-xei-2013',
  },
  {
    id: 'fallback-hb20',
    title: 'Hyundai HB20',
    version: 'Comfort 1.0 12V',
    fipePriceBrl: 48200,
    fipeReferenceYear: 2015,
    fipeReferenceMonth: 'dez/2026',
    thumbnailUrl: '/images/cars/hb20-1-0-kappa-2015.jpg',
    brandSlug: 'hyundai',
    generationSlug: 'hb20-1-0-kappa-2015',
  },
  {
    id: 'fallback-civic',
    title: 'Honda Civic',
    version: 'LXR 2.0 16V AT',
    fipePriceBrl: 70900,
    fipeReferenceYear: 2015,
    fipeReferenceMonth: 'dez/2026',
    thumbnailUrl: '/images/cars/civic-2-0-lxr-2015.jpg',
    brandSlug: 'honda',
    generationSlug: 'civic-2-0-lxr-2015',
  },
  {
    id: 'fallback-onix',
    title: 'Chevrolet Onix',
    version: 'Joy / LT 1.0',
    fipePriceBrl: 43900,
    fipeReferenceYear: 2017,
    fipeReferenceMonth: 'dez/2026',
    thumbnailUrl: '/images/cars/onix-1-0-spe4-2017.jpg',
    brandSlug: 'chevrolet',
    generationSlug: 'onix-1-0-spe4-2017',
  },
];

@Component({
  selector: 'cc-catalog-list-page',
  standalone: true,
  providers: [CatalogFacade],
  imports: [
    FormsModule,
    RouterLink,
    VehicleFiltersComponent,
    VehicleCardComponent,
    EnthusiastChannelsComponent,
    AboutOriginComponent,
    SpinnerComponent,
    CustomSelectComponent,
    EmptyStateComponent,
    ScrollRevealDirective,
    BrlCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './catalog-list.page.html',
  styleUrl: './catalog-list.page.scss',
})
export class CatalogListPage implements OnInit {
  protected readonly facade = inject(CatalogFacade);
  protected readonly toWebp = toWebpUrl;
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);

  protected heroQuery = '';
  protected readonly heroBudget = signal('');
  protected readonly heroTransmission = signal('');
  protected readonly heroProfile = signal('');
  protected readonly heroFiltersOpen = signal(false);

  protected readonly activeHeroFiltersCount = computed(() => {
    let count = 0;
    if (this.heroBudget()) count++;
    if (this.heroTransmission()) count++;
    if (this.heroProfile()) count++;
    return count;
  });

  protected readonly heroBudgetOptions: readonly SelectOption[] = [
    { value: '', label: 'Faixa de preço' },
    { value: 'up-to-15k', label: 'Até R$ 15 mil' },
    { value: '15k-20k', label: 'R$ 15 a 20 mil' },
    { value: '20k-30k', label: 'R$ 20 a 30 mil' },
    { value: '30k-45k', label: 'R$ 30 a 45 mil' },
    { value: '45k-60k', label: 'R$ 45 a 60 mil' },
    { value: 'above-60k', label: 'Acima de R$ 60 mil' },
  ];

  protected readonly heroTransmissionOptions: readonly SelectOption[] = [
    { value: '', label: 'Câmbio' },
    { value: 'MANUAL', label: 'Manual' },
    { value: 'AUTOMATIC', label: 'Automático' },
    { value: 'CVT', label: 'CVT' },
  ];

  protected readonly heroProfileOptions: readonly SelectOption[] = [
    { value: '', label: 'Perfil de uso' },
    { value: 'PRIMEIRO_CARRO', label: 'Primeiro carro' },
    { value: 'URBANO', label: 'Urbano' },
    { value: 'ESTRADA', label: 'Estrada' },
    { value: 'FAMILIA', label: 'Família' },
  ];
  protected readonly selectedBudgetId = signal<string | null>(null);
  protected readonly selectedProfileId = signal<string>('all');
  private readonly cachedFeatured = signal<readonly VehicleCardSummary[]>([]);

  protected readonly showcaseCards = computed<readonly ShowcaseCard[]>(() => {
    const source =
      this.cachedFeatured().length > 0
        ? this.cachedFeatured()
        : this.facade.vehicles().slice(0, 4);

    if (source.length === 0) {
      return FALLBACK_SHOWCASE;
    }

    return source.map((car) => {
      const clean = car.displayName.replace(/\s*\(\d{4}[–-]\d{4}\)\s*$/, '').trim();
      const version = clean.startsWith(car.modelName)
        ? clean.slice(car.modelName.length).trim()
        : clean;
      return {
        id: car.id,
        title: `${car.brandName} ${car.modelName}`,
        version: version || (car.engineCode ?? ''),
        fipePriceBrl: car.fipePriceBrl,
        fipeReferenceYear: car.fipeReferenceYear ?? car.yearStart,
        fipeReferenceMonth: formatShortFipeMonth(car.fipeReferenceMonth),
        thumbnailUrl: car.thumbnailUrl ?? '/images/cars/corolla-2-0-xei-2013.jpg',
        brandSlug: car.brandSlug,
        generationSlug: car.generationSlug,
      };
    });
  });

  protected readonly budgetPresets: readonly BudgetPreset[] = [
    { id: 'up-to-15k', label: 'Até R$ 15 mil', maxPrice: 15000 },
    { id: '15k-20k', label: 'R$ 15 a 20 mil', minPrice: 15000, maxPrice: 20000 },
    { id: '20k-30k', label: 'R$ 20 a 30 mil', minPrice: 20000, maxPrice: 30000 },
    { id: '30k-45k', label: 'R$ 30 a 45 mil', minPrice: 30000, maxPrice: 45000 },
    { id: '45k-60k', label: 'R$ 45 a 60 mil', minPrice: 45000, maxPrice: 60000 },
    { id: 'above-60k', label: 'Acima de R$ 60 mil', minPrice: 60000 },
  ];

  protected readonly profileItems: readonly ProfileItem[] = [
    { id: 'all', label: 'Todos os modelos', icon: 'all', filters: {} },
    {
      id: 'primeiro-carro',
      label: 'Primeiro carro',
      icon: 'shield',
      filters: { usageProfile: 'PRIMEIRO_CARRO', sort: 'PRICE_ASC' },
    },
    {
      id: 'urbano',
      label: 'Urbano',
      icon: 'urban',
      filters: { usageProfile: 'URBANO', sort: 'POPULARITY_DESC' },
    },
    {
      id: 'estrada',
      label: 'Estrada',
      icon: 'road',
      filters: { usageProfile: 'ESTRADA', sort: 'POPULARITY_DESC' },
    },
    {
      id: 'familia',
      label: 'Família',
      icon: 'family',
      filters: { usageProfile: 'FAMILIA', sort: 'PRICE_ASC' },
    },
    {
      id: 'baixa-manutencao',
      label: 'Baixa manutenção',
      icon: 'wrench',
      filters: { maintenanceTier: 'LOW', sort: 'MAINTENANCE_ASC' },
    },
  ];

  protected readonly activeFilterChips = computed<readonly ActiveFilterChip[]>(() => {
    const c = this.facade.criteria();
    const chips: ActiveFilterChip[] = [];
    if (c.q) {
      chips.push({ key: 'q', label: `Busca: "${c.q}"` });
    }
    if (c.brandSlug) {
      const brand = this.facade.brands().find((b) => b.slug === c.brandSlug);
      chips.push({ key: 'brandSlug', label: `Marca: ${brand?.name ?? c.brandSlug}` });
    }
    if (c.minPrice !== undefined && c.maxPrice !== undefined) {
      chips.push({
        key: 'price',
        label: `R$ ${(c.minPrice / 1000).toFixed(0)}k – R$ ${(c.maxPrice / 1000).toFixed(0)}k`,
      });
    } else if (c.maxPrice !== undefined) {
      chips.push({ key: 'price', label: `Até R$ ${(c.maxPrice / 1000).toFixed(0)} mil` });
    } else if (c.minPrice !== undefined) {
      chips.push({ key: 'price', label: `Acima de R$ ${(c.minPrice / 1000).toFixed(0)} mil` });
    }
    if (c.transmission) {
      chips.push({ key: 'transmission', label: `Câmbio: ${formatTransmissionLabel(c.transmission)}` });
    }
    if (c.maintenanceTier) {
      const labels = { LOW: 'Baixa', MEDIUM: 'Média', HIGH: 'Alta' };
      chips.push({ key: 'maintenanceTier', label: `Manutenção: ${labels[c.maintenanceTier]}` });
    }
    if (c.usageProfile) {
      chips.push({ key: 'usageProfile', label: `Perfil: ${formatUsageProfileLabel(c.usageProfile)}` });
    }
    return chips;
  });

  constructor() {
    effect(() => {
      const list = this.facade.vehicles();
      if (this.cachedFeatured().length === 0 && list.length >= 4 && this.activeFilterChips().length === 0) {
        const seen = new Set<string>();
        const distinct: VehicleCardSummary[] = [];
        for (const car of list) {
          const key = `${car.brandSlug}-${car.modelName}`;
          if (!seen.has(key)) {
            seen.add(key);
            distinct.push(car);
            if (distinct.length === 4) {
              break;
            }
          }
        }
        this.cachedFeatured.set(distinct.length > 0 ? distinct : list.slice(0, 4));
      }
    });
  }

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'ConfereCar | Comprar usado sem surpresa',
      description:
        'Confira a FIPE, o custo de manutenção e os pontos de atenção antes de fechar negócio.',
    });

    this.route.queryParamMap.subscribe((params) => {
      const q = params.get('q')?.trim() ?? '';
      const rawMax = params.get('maxPrice');
      const maxPrice = rawMax ? Number(rawMax) : NaN;
      this.heroQuery = q;
      if (q || (!Number.isNaN(maxPrice) && maxPrice > 0)) {
        this.facade.applyFilters({
          q: q || undefined,
          maxPrice: !Number.isNaN(maxPrice) && maxPrice > 0 ? maxPrice : undefined,
        });
        if (!Number.isNaN(maxPrice) && maxPrice > 0) {
          setTimeout(() => this.scrollToModels(), 150);
        }
      } else {
        this.facade.loadInitial();
      }
    });
  }

  protected onFiltersChange(filters: Partial<VehicleSearchParams>): void {
    this.selectedProfileId.set('all');
    this.facade.applyFilters(filters);
  }

  protected removeFilterChip(key: string): void {
    const next: Record<string, unknown> = { ...this.facade.criteria() };
    if (key === 'price') {
      delete next['minPrice'];
      delete next['maxPrice'];
      this.selectedBudgetId.set(null);
      this.heroBudget.set('');
    } else {
      delete next[key];
      if (key === 'q') {
        this.heroQuery = '';
      }
      if (key === 'transmission') {
        this.heroTransmission.set('');
      }
      if (key === 'usageProfile') {
        this.heroProfile.set('');
      }
      this.selectedProfileId.set('all');
    }
    this.facade.applyFilters(next as Partial<VehicleSearchParams>);
  }

  protected toggleHeroFilters(): void {
    this.heroFiltersOpen.update((open) => !open);
  }

  protected submitHeroSearch(): void {
    this.selectedProfileId.set('all');
    const preset = this.budgetPresets.find((p) => p.id === this.heroBudget());
    this.selectedBudgetId.set(preset?.id ?? null);
    this.facade.applyFilters({
      q: this.heroQuery.trim() || undefined,
      minPrice: preset?.minPrice,
      maxPrice: preset?.maxPrice,
      transmission: (this.heroTransmission() || undefined) as TransmissionType | undefined,
      usageProfile: (this.heroProfile() || undefined) as UsageProfile | undefined,
    });
    this.heroFiltersOpen.set(false);
    this.scrollToModels();
  }

  protected selectProfile(item: ProfileItem): void {
    this.selectedProfileId.set(item.id);
    if (item.id === 'all') {
      this.resetAll();
      return;
    }
    this.selectedBudgetId.set(null);
    this.heroBudget.set('');
    this.heroTransmission.set('');
    this.heroProfile.set(item.filters.usageProfile ?? '');
    this.heroQuery = '';
    this.facade.applyFilters(item.filters);
    this.scrollToModels();
  }

  protected selectBudget(preset: BudgetPreset): void {
    if (this.selectedBudgetId() === preset.id) {
      this.selectedBudgetId.set(null);
      this.heroBudget.set('');
      this.facade.applyFilters({ q: this.heroQuery.trim() || undefined });
      return;
    }
    this.selectedBudgetId.set(preset.id);
    this.heroBudget.set(preset.id);
    this.facade.applyFilters({
      q: this.heroQuery.trim() || undefined,
      minPrice: preset.minPrice,
      maxPrice: preset.maxPrice,
    });
  }

  protected readonly pageStart = computed(() =>
    this.facade.totalElements() === 0
      ? 0
      : this.facade.currentPage() * this.facade.pageSize() + 1,
  );
  protected readonly pageEnd = computed(() =>
    Math.min(
      (this.facade.currentPage() + 1) * this.facade.pageSize(),
      this.facade.totalElements(),
    ),
  );
  protected readonly pageNumbers = computed(() =>
    Array.from({ length: this.facade.totalPages() }, (_, idx) => idx),
  );

  protected scrollToModels(): void {
    this.document.getElementById('modelos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected changePage(page: number): void {
    if (page < 0 || page >= this.facade.totalPages() || page === this.facade.currentPage()) {
      return;
    }
    this.facade.goToPage(page);
    this.scrollToModels();
  }

  protected resetAll(): void {
    this.heroQuery = '';
    this.heroBudget.set('');
    this.heroTransmission.set('');
    this.heroProfile.set('');
    this.heroFiltersOpen.set(false);
    this.selectedBudgetId.set(null);
    this.selectedProfileId.set('all');
    this.facade.resetFilters();
  }
}
