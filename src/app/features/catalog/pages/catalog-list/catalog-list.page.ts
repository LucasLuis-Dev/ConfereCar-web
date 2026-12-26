import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import {
  formatTransmissionLabel,
  formatUsageProfileLabel,
} from '../../../../core/utils/formatters.util';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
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
  readonly fipePriceBrl: number | null;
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
    fipePriceBrl: 68900,
    thumbnailUrl: '/images/cars/corolla-2-0-xei-2013.jpg',
    brandSlug: 'toyota',
    generationSlug: 'corolla-2-0-xei-2013',
  },
  {
    id: 'fallback-hb20',
    title: 'Hyundai HB20',
    fipePriceBrl: 45900,
    thumbnailUrl: '/images/cars/hb20-1-0-kappa-2015.jpg',
    brandSlug: 'hyundai',
    generationSlug: 'hb20-1-0-kappa-2015',
  },
  {
    id: 'fallback-civic',
    title: 'Honda Civic',
    fipePriceBrl: 72500,
    thumbnailUrl: '/images/cars/civic-2-0-lxr-2015.jpg',
    brandSlug: 'honda',
    generationSlug: 'civic-2-0-lxr-2015',
  },
  {
    id: 'fallback-onix',
    title: 'Chevrolet Onix',
    fipePriceBrl: 43900,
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
    EmptyStateComponent,
    ScrollRevealDirective,
    BrlCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-hero-band">
      <div class="cc-container cc-hero-band__inner">
        <h1 class="cc-hero-band__title">
          Comprar usado<br />sem surpresa.
        </h1>
        <p class="cc-hero-band__subtitle">
          Confira a FIPE, o custo de manutenção e os pontos de atenção antes de fechar negócio.
        </p>

        <form class="cc-glass-search" (ngSubmit)="submitHeroSearch()" role="search">
          <label class="cc-glass-search__field">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              name="heroQuery"
              [(ngModel)]="heroQuery"
              placeholder="Buscar marca ou modelo"
              aria-label="Buscar marca ou modelo"
            />
          </label>

          <span class="cc-glass-search__sep" aria-hidden="true"></span>

          <label class="cc-glass-search__field">
            <select name="heroBudget" [(ngModel)]="heroBudget" aria-label="Faixa de preço">
              <option value="">Faixa de preço</option>
              <option value="up-to-28k">Até R$ 28 mil</option>
              <option value="28k-45k">R$ 28 a 45 mil</option>
              <option value="45k-60k">R$ 45 a 60 mil</option>
              <option value="above-60k">Acima de R$ 60 mil</option>
            </select>
          </label>

          <span class="cc-glass-search__sep" aria-hidden="true"></span>

          <label class="cc-glass-search__field">
            <select name="heroTransmission" [(ngModel)]="heroTransmission" aria-label="Câmbio">
              <option value="">Câmbio</option>
              <option value="MANUAL">Manual</option>
              <option value="AUTOMATIC">Automático</option>
              <option value="CVT">CVT</option>
            </select>
          </label>

          <span class="cc-glass-search__sep" aria-hidden="true"></span>

          <label class="cc-glass-search__field">
            <select name="heroProfile" [(ngModel)]="heroProfile" aria-label="Perfil de uso">
              <option value="">Perfil de uso</option>
              <option value="PRIMEIRO_CARRO">Primeiro carro</option>
              <option value="URBANO">Urbano</option>
              <option value="ESTRADA">Estrada</option>
              <option value="FAMILIA">Família</option>
            </select>
          </label>

          <button type="submit" class="cc-glass-search__btn">Buscar carro</button>
        </form>

        <div class="cc-cat-block">
          <p class="cc-cat-block__label">Explore por perfil</p>
          <div class="cc-cat-strip" role="group" aria-label="Explore por perfil">
            @for (item of profileItems; track item.id) {
              <button
                type="button"
                class="cc-cat-item"
                [class.is-active]="selectedProfileId() === item.id"
                (click)="selectProfile(item)"
              >
                @switch (item.icon) {
                  @case ('all') {
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M5 17h14M6 12l2-5h8l2 5M5 12h14v5H5z" />
                      <circle cx="8" cy="17" r="1.5" />
                      <circle cx="16" cy="17" r="1.5" />
                    </svg>
                  }
                  @case ('shield') {
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  }
                  @case ('urban') {
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M3 3v18h18" />
                      <path d="m7 14 4-4 4 4 5-5" />
                    </svg>
                  }
                  @case ('road') {
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  }
                  @case ('family') {
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M5 17h14M6 12l2-5h8l2 5M5 12h14v5H5z" />
                      <path d="M12 7v5" />
                    </svg>
                  }
                  @default {
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                    </svg>
                  }
                }
                <span>{{ item.label }}</span>
              </button>
            }
          </div>
        </div>

        <div class="cc-showcase-block">
          <div class="cc-showcase-head">
            <h2 class="cc-showcase-block__title">Modelos mais buscados</h2>
            <button type="button" class="cc-showcase-head__link" (click)="scrollToModels()">
              Ver catálogo →
            </button>
          </div>
          <div class="cc-showcase-grid">
            @for (car of showcaseCards(); track car.id) {
              <a
                class="cc-showcase-card"
                [routerLink]="['/carros', car.brandSlug, car.generationSlug]"
              >
                <img [src]="car.thumbnailUrl" [alt]="car.title" loading="eager" />
                <div class="cc-showcase-card__meta">
                  <div>
                    <h3 class="cc-showcase-card__name">{{ car.title }}</h3>
                    <span class="cc-showcase-card__fipe">
                      {{ car.fipePriceBrl | brlCurrency }} FIPE
                    </span>
                  </div>
                  <span class="cc-showcase-card__arrow" aria-hidden="true">→</span>
                </div>
              </a>
            }
          </div>
        </div>
      </div>
    </section>

    <div class="cc-container">
      <section class="cc-budget-strip" id="orcamento" aria-label="Encontre pelo seu orçamento" ccReveal>
        <div class="cc-budget-strip__info">
          <span class="cc-budget-strip__icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
              <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
            </svg>
          </span>
          <div>
            <h2>Encontre pelo seu orçamento</h2>
            <p>Selecione a faixa de valor à vista</p>
          </div>
        </div>

        <div class="cc-budget-strip__pills" role="group" aria-label="Faixas de valor à vista">
          @for (preset of budgetPresets; track preset.id) {
            <button
              type="button"
              class="cc-budget-pill"
              [class.selected]="selectedBudgetId() === preset.id"
              (click)="selectBudget(preset)"
            >
              {{ preset.label }}
            </button>
          }
        </div>
      </section>

      <section class="cc-home-section catalog-results" id="modelos">
        <div class="catalog-head" ccReveal>
          <h2>Explore os modelos</h2>
          <p>
            @if (!facade.loading() && !facade.error()) {
              <strong>{{ facade.totalElements() }}</strong>
              {{ facade.totalElements() === 1 ? 'veículo encontrado' : 'veículos encontrados' }}
            } @else {
              Fichas isoladas por geração e motorização
            }
          </p>
        </div>

        <div class="catalog-filters">
          <cc-vehicle-filters
            [brands]="facade.brands()"
            [criteria]="facade.criteria()"
            (filtersChange)="onFiltersChange($event)"
            (filtersReset)="resetAll()"
          />
        </div>

        @if (activeFilterChips().length > 0) {
          <div class="active-chips" aria-label="Filtros ativos">
            @for (chip of activeFilterChips(); track chip.key) {
              <button type="button" class="active-chip" (click)="removeFilterChip(chip.key)">
                <span>{{ chip.label }}</span>
                <span class="active-chip__x" aria-hidden="true">×</span>
              </button>
            }
            <button type="button" class="active-chips__clear" (click)="resetAll()">
              Limpar tudo
            </button>
          </div>
        }

        @if (facade.loading()) {
          <cc-spinner label="Buscando fichas técnicas..." />
        } @else if (facade.error()) {
          <cc-empty-state
            title="Não foi possível carregar o catálogo"
            [description]="facade.error()!"
          >
            <button type="button" class="cc-btn cc-btn-primary" (click)="facade.loadInitial()">
              Tentar novamente
            </button>
          </cc-empty-state>
        } @else if (facade.isEmpty()) {
          <cc-empty-state
            title="Nenhum modelo encontrado"
            description="Ajuste a faixa de orçamento, câmbio ou perfil de uso para ver outras opções."
          >
            <button type="button" class="cc-btn cc-btn-outline" (click)="resetAll()">
              Limpar filtros
            </button>
          </cc-empty-state>
        } @else {
          <div class="cargrid">
            @for (vehicle of facade.vehicles(); track vehicle.id) {
              <cc-vehicle-card [vehicle]="vehicle" />
            }
          </div>

          @if (facade.totalPages() > 1) {
            <nav class="pagination" aria-label="Paginação do catálogo">
              <p class="pagination__info">
                Mostrando <strong>{{ pageStart() }}–{{ pageEnd() }}</strong> de
                <strong>{{ facade.totalElements() }}</strong> veículos
              </p>

              <div class="pagination__controls">
                <button
                  type="button"
                  class="pagination__btn"
                  [disabled]="facade.currentPage() === 0"
                  (click)="changePage(facade.currentPage() - 1)"
                >
                  ← Anterior
                </button>

                @for (p of pageNumbers(); track p) {
                  <button
                    type="button"
                    class="pagination__btn pagination__btn--num"
                    [class.is-active]="p === facade.currentPage()"
                    [attr.aria-current]="p === facade.currentPage() ? 'page' : null"
                    (click)="changePage(p)"
                  >
                    {{ p + 1 }}
                  </button>
                }

                <button
                  type="button"
                  class="pagination__btn"
                  [disabled]="facade.currentPage() >= facade.totalPages() - 1"
                  (click)="changePage(facade.currentPage() + 1)"
                >
                  Próxima →
                </button>
              </div>
            </nav>
          }
        }
      </section>

      <cc-enthusiast-channels ccReveal />
      <cc-about-origin ccReveal />
    </div>
  `,
  styles: `
    .catalog-results,
    #orcamento {
      scroll-margin-top: 84px;
    }
    .catalog-head h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.6px;
      color: #0d2430;
    }
    .catalog-head p {
      margin: 3px 0 0;
      font-size: 13px;
      color: var(--cc-text-muted);
    }
    .catalog-head strong {
      color: #0d2430;
    }
    .catalog-filters {
      margin: 14px 0 20px;
    }
    .active-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: -8px 0 18px;
    }
    .active-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid #c9d9fb;
      background: var(--cc-blue-soft);
      color: var(--cc-blue);
      border-radius: 99px;
      padding: 4px 10px 4px 12px;
      font-family: var(--cc-font-body);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .active-chip:hover {
      background: #dce6ff;
    }
    .active-chip__x {
      font-size: 14px;
      line-height: 1;
      opacity: 0.75;
    }
    .active-chips__clear {
      border: 0;
      background: transparent;
      color: var(--cc-text-muted);
      font-family: var(--cc-font-body);
      font-size: 12px;
      font-weight: 700;
      padding: 4px 6px;
      cursor: pointer;
    }
    .active-chips__clear:hover {
      color: var(--cc-text);
      text-decoration: underline;
    }
    .cargrid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 22px;
    }
    .pagination {
      margin-top: 28px;
      padding-top: 20px;
      border-top: 1px solid var(--cc-divider);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .pagination__info {
      margin: 0;
      font-size: 13px;
      color: var(--cc-text-muted);
    }
    .pagination__info strong {
      color: #0d2430;
    }
    .pagination__controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }
    .pagination__btn {
      min-width: 38px;
      height: 38px;
      padding: 0 13px;
      border-radius: 10px;
      border: 1px solid #e3eaf0;
      background: #ffffff;
      color: #334155;
      font-family: var(--cc-font-body);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .pagination__btn:hover:not(:disabled) {
      border-color: #0d2430;
      color: #0d2430;
    }
    .pagination__btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .pagination__btn.is-active {
      background: #0d2430;
      border-color: #0d2430;
      color: #ffffff;
    }
    @media (max-width: 1000px) {
      .cargrid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 650px) {
      .cargrid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class CatalogListPage implements OnInit {
  protected readonly facade = inject(CatalogFacade);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);

  protected heroQuery = '';
  protected heroBudget = '';
  protected heroTransmission = '';
  protected heroProfile = '';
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

    return source.map((car) => ({
      id: car.id,
      title: `${car.brandName} ${car.modelName}`,
      fipePriceBrl: car.fipePriceBrl,
      thumbnailUrl: car.thumbnailUrl ?? '/images/cars/corolla-2-0-xei-2013.jpg',
      brandSlug: car.brandSlug,
      generationSlug: car.generationSlug,
    }));
  });

  protected readonly budgetPresets: readonly BudgetPreset[] = [
    { id: 'up-to-28k', label: 'Até R$ 28 mil', maxPrice: 28000 },
    { id: '28k-45k', label: 'R$ 28 a 45 mil', minPrice: 28000, maxPrice: 45000 },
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
      this.heroQuery = q;
      if (q) {
        this.facade.applyFilters({ q });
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
      this.heroBudget = '';
    } else {
      delete next[key];
      if (key === 'q') {
        this.heroQuery = '';
      }
      if (key === 'transmission') {
        this.heroTransmission = '';
      }
      if (key === 'usageProfile') {
        this.heroProfile = '';
      }
      this.selectedProfileId.set('all');
    }
    this.facade.applyFilters(next as Partial<VehicleSearchParams>);
  }

  protected submitHeroSearch(): void {
    this.selectedProfileId.set('all');
    const preset = this.budgetPresets.find((p) => p.id === this.heroBudget);
    this.selectedBudgetId.set(preset?.id ?? null);
    this.facade.applyFilters({
      q: this.heroQuery.trim() || undefined,
      minPrice: preset?.minPrice,
      maxPrice: preset?.maxPrice,
      transmission: (this.heroTransmission || undefined) as TransmissionType | undefined,
      usageProfile: (this.heroProfile || undefined) as UsageProfile | undefined,
    });
    this.scrollToModels();
  }

  protected selectProfile(item: ProfileItem): void {
    this.selectedProfileId.set(item.id);
    if (item.id === 'all') {
      this.resetAll();
      return;
    }
    this.selectedBudgetId.set(null);
    this.heroBudget = '';
    this.heroTransmission = '';
    this.heroProfile = item.filters.usageProfile ?? '';
    this.heroQuery = '';
    this.facade.applyFilters(item.filters);
    this.scrollToModels();
  }

  protected selectBudget(preset: BudgetPreset): void {
    if (this.selectedBudgetId() === preset.id) {
      this.selectedBudgetId.set(null);
      this.heroBudget = '';
      this.facade.applyFilters({ q: this.heroQuery.trim() || undefined });
      return;
    }
    this.selectedBudgetId.set(preset.id);
    this.heroBudget = preset.id;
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
    this.heroBudget = '';
    this.heroTransmission = '';
    this.heroProfile = '';
    this.selectedBudgetId.set(null);
    this.selectedProfileId.set('all');
    this.facade.resetFilters();
  }
}
