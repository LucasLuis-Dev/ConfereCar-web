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
import { TransmissionType } from '../../../../shared/models/vehicle-enums.model';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { VehicleCardComponent } from '../../components/vehicle-card/vehicle-card.component';
import { VehicleFiltersComponent } from '../../components/vehicle-filters/vehicle-filters.component';
import { CatalogFacade } from '../../facades/catalog.facade';
import { VehicleCardSummary, VehicleSearchParams } from '../../models/catalog.model';

interface BudgetPreset {
  readonly id: string;
  readonly label: string;
  readonly caption: string;
  readonly minPrice?: number;
  readonly maxPrice?: number;
}

interface CategoryItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly filters: Partial<VehicleSearchParams>;
}

interface ActiveFilterChip {
  readonly key: string;
  readonly label: string;
}

@Component({
  selector: 'cc-catalog-list-page',
  standalone: true,
  providers: [CatalogFacade],
  imports: [
    FormsModule,
    RouterLink,
    VehicleFiltersComponent,
    VehicleCardComponent,
    SpinnerComponent,
    EmptyStateComponent,
    BrlCurrencyPipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-hero-band">
      <div class="cc-container cc-hero-band__inner">
        <h1 class="cc-hero-band__title">
          Escolha seu usado<br />sem surpresas.
        </h1>
        <p class="cc-hero-band__subtitle">
          Raio-X por geração e motorização com defeitos crônicos, cesta de peças confiáveis,
          Tabela FIPE e checklist interativo no celular.
        </p>

        <form class="cc-glass-search" (ngSubmit)="submitHeroSearch()" role="search">
          <label class="cc-glass-search__field">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="search"
              name="heroQuery"
              [(ngModel)]="heroQuery"
              placeholder="Marca ou modelo (ex: Onix, Punto)"
              aria-label="Qual marca ou modelo?"
            />
          </label>

          <span class="cc-glass-search__sep" aria-hidden="true"></span>

          <label class="cc-glass-search__field">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            <select name="heroBudget" [(ngModel)]="heroBudget" aria-label="Faixa de orçamento">
              <option value="">Qualquer orçamento</option>
              <option value="up-to-28k">Até R$ 28 mil</option>
              <option value="28k-45k">R$ 28k – R$ 45k</option>
              <option value="45k-60k">R$ 45k – R$ 60k</option>
              <option value="above-60k">Acima de R$ 60 mil</option>
            </select>
          </label>

          <span class="cc-glass-search__sep" aria-hidden="true"></span>

          <label class="cc-glass-search__field">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="5" cy="6" r="2" />
              <circle cx="12" cy="6" r="2" />
              <circle cx="19" cy="6" r="2" />
              <circle cx="5" cy="18" r="2" />
              <circle cx="12" cy="18" r="2" />
              <path d="M5 8v8M12 8v8M19 8v4H5" />
            </svg>
            <select name="heroTransmission" [(ngModel)]="heroTransmission" aria-label="Câmbio">
              <option value="">Qualquer câmbio</option>
              <option value="MANUAL">Manual</option>
              <option value="AUTOMATIC">Automático</option>
              <option value="CVT">CVT</option>
            </select>
          </label>

          <button type="submit" class="cc-glass-search__btn">Buscar</button>
        </form>

        <div class="cc-cat-block">
          <p class="cc-cat-block__label">Principais categorias</p>
          <div class="cc-cat-strip" role="group" aria-label="Categorias rápidas">
            @for (cat of categories; track cat.id) {
              <button
                type="button"
                class="cc-cat-item"
                [class.is-active]="selectedCategoryId() === cat.id"
                (click)="selectCategory(cat)"
              >
                @switch (cat.icon) {
                  @case ('key') {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="7.5" cy="15.5" r="4.5" />
                      <path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3" />
                    </svg>
                  }
                  @case ('wallet') {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
                      <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
                    </svg>
                  }
                  @case ('wrench') {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                    </svg>
                  }
                  @case ('auto') {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 2" />
                    </svg>
                  }
                  @case ('cvt') {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  }
                  @case ('family') {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  }
                  @case ('city') {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="4" y="2" width="16" height="20" rx="2" />
                      <path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                    </svg>
                  }
                  @default {
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M4 19 8 5h8l4 14" />
                      <path d="M12 8v3M12 14v3" />
                    </svg>
                  }
                }
                <span>{{ cat.label }}</span>
              </button>
            }
          </div>
        </div>

        @if (featuredVehicles().length > 0) {
          <div class="cc-showcase-block">
            <h2 class="cc-showcase-block__title">Mais procurados nos marketplaces</h2>
            <div class="cc-showcase-grid">
              @for (car of featuredVehicles(); track car.id) {
                <a
                  class="cc-showcase-card"
                  [routerLink]="['/carros', car.brandSlug, car.generationSlug]"
                >
                  @if (car.thumbnailUrl) {
                    <img
                      [src]="car.thumbnailUrl"
                      [alt]="car.brandName + ' ' + car.displayName"
                      loading="eager"
                    />
                  }
                  <div class="cc-showcase-card__meta">
                    <div>
                      <h3 class="cc-showcase-card__name">{{ car.brandName }} {{ car.modelName }}</h3>
                      <span class="cc-showcase-card__year">{{ car.yearStart }}–{{ car.yearEnd }}</span>
                    </div>
                    <span class="cc-showcase-card__fipe">{{ car.fipePriceBrl | brlCurrency }}</span>
                  </div>
                </a>
              }
            </div>
          </div>
        }
      </div>
    </section>

    <div class="cc-container">
      <section class="cc-home-section" aria-label="Destaques editoriais">
        <div class="cc-section-head">
          <div>
            <h2>Destaques para decidir rápido</h2>
            <p>Atalhos curados com base em custo real de manutenção e liquidez.</p>
          </div>
        </div>

        <div class="cc-offers-grid">
          <article class="cc-offer-card">
            <img
              class="cc-offer-card__img"
              src="/images/cars/celta-1-0-vhce-2011.jpg"
              alt="Chevrolet Celta — locomoção barata até R$ 28 mil"
              loading="lazy"
            />
            <div class="cc-offer-card__body">
              <p class="cc-offer-card__eyebrow">Locomoção barata</p>
              <h3 class="cc-offer-card__title">Primeiros carros até R$ 28 mil</h3>
              <p class="cc-offer-card__desc">
                Modelos de manutenção simples e peças baratas para rodar gastando pouco.
              </p>
              <button
                type="button"
                class="cc-btn cc-btn-primary cc-offer-card__btn"
                (click)="applyHighlight('up-to-28k', { maxPrice: 28000, maintenanceTier: 'LOW', sort: 'PRICE_ASC' })"
              >
                Ver econômicos →
              </button>
            </div>
          </article>

          <article class="cc-offer-card">
            <img
              class="cc-offer-card__img"
              src="/images/cars/corolla-2-0-xei-2013.jpg"
              alt="Toyota Corolla — automáticos e CVT confiáveis"
              loading="lazy"
            />
            <div class="cc-offer-card__body">
              <p class="cc-offer-card__eyebrow">Conforto sem surpresa</p>
              <h3 class="cc-offer-card__title">Automáticos e CVT confiáveis</h3>
              <p class="cc-offer-card__desc">
                Fuja de automatizados problemáticos com fichas que mostram câmbio e revisão.
              </p>
              <button
                type="button"
                class="cc-btn cc-btn-primary cc-offer-card__btn"
                (click)="applyHighlight('automaticos', { transmission: 'AUTOMATIC', sort: 'PRICE_ASC' })"
              >
                Ver automáticos →
              </button>
            </div>
          </article>
        </div>
      </section>

      <section class="cc-home-section budget-section" id="orcamento">
        <div class="cc-section-head">
          <div>
            <h2>Encontre pelo seu orçamento</h2>
            <p>Filtre modelos compatíveis com o valor disponível à vista.</p>
          </div>
        </div>

        <div class="pricepills" role="group" aria-label="Faixas de orçamento">
          @for (preset of budgetPresets; track preset.id) {
            <button
              type="button"
              class="pricepill"
              [class.selected]="selectedBudgetId() === preset.id"
              (click)="selectBudget(preset)"
            >
              <strong>{{ preset.label }}</strong>
              <span>{{ preset.caption }}</span>
            </button>
          }
        </div>
      </section>

      <section class="cc-home-section catalog-results" id="modelos">
        <div class="cc-section-head">
          <div>
            <h2>Modelos analisados</h2>
            <p>
              @if (!facade.loading() && !facade.error()) {
                {{ facade.totalElements() === 1 ? '1 modelo encontrado' : facade.totalElements() + ' modelos encontrados' }}
              } @else {
                Fichas isoladas por geração e motorização
              }
            </p>
          </div>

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
        }
      </section>

      <section class="cc-home-section" aria-label="Checklist pré-compra no celular">
        <div class="cc-expert-banner">
          <p class="cc-expert-banner__eyebrow">Na hora da visita</p>
          <h2 class="cc-expert-banner__title">
            Leve o checklist pré-compra no celular
          </h2>
          <p class="cc-expert-banner__desc">
            Cada geração tem um roteiro objetivo com pontos de motor, câmbio, suspensão, elétrica e
            documentação para marcar item por item enquanto avalia o carro.
          </p>
          <div class="cc-expert-banner__actions">
            <a
              class="cc-btn cc-btn-primary cc-expert-banner__btn"
              routerLink="/carros/toyota/corolla-2-0-xei-2013/checklist"
            >
              Ver checklist de exemplo →
            </a>
            <button
              type="button"
              class="cc-btn cc-expert-banner__ghost"
              (click)="scrollToModels()"
            >
              Escolher meu modelo
            </button>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: `
    .budget-section,
    .catalog-results {
      scroll-margin-top: 88px;
    }
    .pricepills {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    .pricepill {
      text-align: left;
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 14px;
      padding: 14px 16px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-family: var(--cc-font-body);
      box-shadow: 0 4px 14px rgba(16, 44, 61, 0.03);
      transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
    }
    .pricepill strong {
      font-family: var(--cc-font-display);
      font-size: 15px;
      font-weight: 800;
      color: var(--cc-text);
    }
    .pricepill span {
      font-size: 12px;
      color: var(--cc-text-muted);
    }
    .pricepill:hover {
      border-color: var(--cc-blue-border);
      transform: translateY(-1px);
    }
    .pricepill.selected {
      background: var(--cc-blue-soft);
      border-color: var(--cc-blue-border);
    }
    .pricepill.selected strong,
    .pricepill.selected span {
      color: var(--cc-blue);
    }
    .active-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: -4px 0 14px;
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
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }
    @media (max-width: 1040px) {
      .cargrid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
    @media (max-width: 900px) {
      .cargrid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .pricepills {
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
  protected readonly selectedBudgetId = signal<string | null>(null);
  protected readonly selectedCategoryId = signal<string | null>(null);
  private readonly cachedFeatured = signal<readonly VehicleCardSummary[]>([]);
  protected readonly featuredVehicles = computed(() =>
    this.cachedFeatured().length > 0 ? this.cachedFeatured() : this.facade.vehicles().slice(0, 4),
  );

  protected readonly budgetPresets: readonly BudgetPreset[] = [
    { id: 'up-to-28k', label: 'Até R$ 28 mil', caption: 'Locomoção barata · 1º carro', maxPrice: 28000 },
    {
      id: '28k-45k',
      label: 'R$ 28 mil a R$ 45 mil',
      caption: 'Bom equilíbrio',
      minPrice: 28000,
      maxPrice: 45000,
    },
    {
      id: '45k-60k',
      label: 'R$ 45 mil a R$ 60 mil',
      caption: 'Mais conforto',
      minPrice: 45000,
      maxPrice: 60000,
    },
    {
      id: 'above-60k',
      label: 'Acima de R$ 60 mil',
      caption: 'Seminovos e completos',
      minPrice: 60000,
    },
  ];

  protected readonly categories: readonly CategoryItem[] = [
    {
      id: 'primeiro-carro',
      label: '1º Carro',
      icon: 'key',
      filters: { usageProfile: 'PRIMEIRO_CARRO', maintenanceTier: 'LOW', sort: 'PRICE_ASC' },
    },
    {
      id: 'up-to-28k',
      label: 'Até R$ 28k',
      icon: 'wallet',
      filters: { maxPrice: 28000, maintenanceTier: 'LOW', sort: 'PRICE_ASC' },
    },
    {
      id: 'manutencao-baixa',
      label: 'Manutenção baixa',
      icon: 'wrench',
      filters: { maintenanceTier: 'LOW', sort: 'MAINTENANCE_ASC' },
    },
    {
      id: 'automaticos',
      label: 'Automáticos',
      icon: 'auto',
      filters: { transmission: 'AUTOMATIC', sort: 'PRICE_ASC' },
    },
    {
      id: 'cvt',
      label: 'CVT',
      icon: 'cvt',
      filters: { transmission: 'CVT', sort: 'PRICE_ASC' },
    },
    {
      id: 'familia',
      label: 'Família',
      icon: 'family',
      filters: { usageProfile: 'FAMILIA', sort: 'PRICE_ASC' },
    },
    {
      id: 'urbano',
      label: 'Urbano',
      icon: 'city',
      filters: { usageProfile: 'URBANO', sort: 'POPULARITY_DESC' },
    },
    {
      id: 'estrada',
      label: 'Estrada',
      icon: 'road',
      filters: { usageProfile: 'ESTRADA', sort: 'POPULARITY_DESC' },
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
        this.cachedFeatured.set(list.slice(0, 4));
      }
    });
  }

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'ConfereCar — Fichas de Carros Usados, Defeitos Crônicos e Manutenção',
      description:
        'Descubra o custo real e os defeitos crônicos antes de fechar negócio. Compare por geração, motorização, cesta de peças e FIPE.',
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
    this.selectedCategoryId.set(null);
    this.facade.applyFilters(filters);
  }

  protected removeFilterChip(key: string): void {
    const next: Record<string, unknown> = { ...this.facade.criteria() };
    if (key === 'price') {
      delete next['minPrice'];
      delete next['maxPrice'];
      this.selectedBudgetId.set(null);
      this.heroBudget = '';
      if (this.selectedCategoryId() === 'up-to-28k') {
        this.selectedCategoryId.set(null);
      }
    } else {
      delete next[key];
      if (key === 'q') {
        this.heroQuery = '';
      }
      if (key === 'transmission') {
        this.heroTransmission = '';
      }
      this.selectedCategoryId.set(null);
    }
    this.facade.applyFilters(next as Partial<VehicleSearchParams>);
  }

  protected submitHeroSearch(): void {
    this.selectedCategoryId.set(null);
    const preset = this.budgetPresets.find((p) => p.id === this.heroBudget);
    this.selectedBudgetId.set(preset?.id ?? null);
    this.facade.applyFilters({
      q: this.heroQuery.trim() || undefined,
      minPrice: preset?.minPrice,
      maxPrice: preset?.maxPrice,
      transmission: (this.heroTransmission || undefined) as TransmissionType | undefined,
    });
    this.scrollToModels();
  }

  protected selectCategory(cat: CategoryItem): void {
    if (this.selectedCategoryId() === cat.id) {
      this.resetAll();
      return;
    }
    this.selectedCategoryId.set(cat.id);
    this.selectedBudgetId.set(cat.id === 'up-to-28k' ? 'up-to-28k' : null);
    this.heroBudget = cat.id === 'up-to-28k' ? 'up-to-28k' : '';
    this.heroTransmission = cat.filters.transmission ?? '';
    this.heroQuery = '';
    this.facade.applyFilters(cat.filters);
    this.scrollToModels();
  }

  protected applyHighlight(id: string, filters: Partial<VehicleSearchParams>): void {
    this.selectedCategoryId.set(id);
    this.selectedBudgetId.set(id === 'up-to-28k' ? 'up-to-28k' : null);
    this.heroBudget = id === 'up-to-28k' ? 'up-to-28k' : '';
    this.heroTransmission = filters.transmission ?? '';
    this.heroQuery = '';
    this.facade.applyFilters(filters);
    this.scrollToModels();
  }

  protected selectBudget(preset: BudgetPreset): void {
    this.selectedCategoryId.set(null);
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

  protected scrollToModels(): void {
    this.document.getElementById('modelos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected resetAll(): void {
    this.heroQuery = '';
    this.heroBudget = '';
    this.heroTransmission = '';
    this.selectedBudgetId.set(null);
    this.selectedCategoryId.set(null);
    this.facade.resetFilters();
  }
}
