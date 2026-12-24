import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import {
  formatTransmissionLabel,
  formatUsageProfileLabel,
} from '../../../../core/utils/formatters.util';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { VehicleCardComponent } from '../../components/vehicle-card/vehicle-card.component';
import { VehicleFiltersComponent } from '../../components/vehicle-filters/vehicle-filters.component';
import { CatalogFacade } from '../../facades/catalog.facade';
import { VehicleSearchParams } from '../../models/catalog.model';

interface BudgetPreset {
  readonly id: string;
  readonly label: string;
  readonly caption: string;
  readonly minPrice?: number;
  readonly maxPrice?: number;
}

interface QuickMode {
  readonly id: string;
  readonly label: string;
  readonly highlight?: boolean;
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
    VehicleFiltersComponent,
    VehicleCardComponent,
    SpinnerComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero">
      <p class="hero__eyebrow">COMPRAR USADO SEM SURPRESA</p>
      <h1 class="hero__title">
        Descubra o custo real e os defeitos crônicos antes de fechar negócio
      </h1>
      <p class="hero__subtitle">
        Fichas técnicas práticas por geração e motorização, cesta de peças confiáveis, referência
        FIPE e checklist interativo para levar no celular.
      </p>

      <form class="searchbig" (ngSubmit)="submitHeroSearch()" role="search">
        <svg class="searchbig__icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.3-4.3"/>
        </svg>
        <input
          type="search"
          name="heroQuery"
          [(ngModel)]="heroQuery"
          placeholder="Qual carro você está procurando?"
          aria-label="Qual carro você está procurando?"
        />
        <button type="submit" class="cc-btn cc-btn-primary">Buscar carro</button>
      </form>

      <div class="suggestions" aria-label="Sugestões rápidas">
        <span>Populares:</span>
        @for (term of quickSuggestions; track term) {
          <button type="button" class="suggestion-chip" (click)="applyQuickSearch(term)">
            {{ term }}
          </button>
        }
      </div>
    </section>

    <section class="budget-section" id="orcamento">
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

      <div class="quickmodes" role="group" aria-label="Busca rápida por objetivo">
        <span class="quickmodes__label">Atalhos:</span>
        <div class="quickmodes__list">
          @for (mode of quickModes; track mode.id) {
            <button
              type="button"
              class="modepill"
              [class.modepill--highlight]="mode.highlight"
              [class.selected]="selectedModeId() === mode.id"
              (click)="selectQuickMode(mode)"
            >
              @if (mode.highlight) {
                <span class="modepill__dot" aria-hidden="true"></span>
              }
              {{ mode.label }}
            </button>
          }
        </div>
      </div>
    </section>

    <section class="catalog-results" id="modelos">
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
  `,
  styles: `
    .hero {
      position: relative;
      overflow: hidden;
      background: var(--cc-navy);
      color: #ffffff;
      border-radius: var(--cc-radius-xl);
      padding: 30px 40px 26px;
      margin-bottom: 20px;
    }
    .hero::after {
      content: '';
      position: absolute;
      width: 380px;
      height: 380px;
      right: -110px;
      top: -110px;
      border-radius: 50%;
      border: 42px solid rgba(131, 214, 177, 0.11);
      box-shadow: 0 0 0 55px rgba(131, 214, 177, 0.05);
      pointer-events: none;
    }
    .hero__eyebrow {
      margin: 0 0 10px;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.3px;
      color: var(--cc-mint);
      position: relative;
    }
    .hero__title {
      margin: 0 0 8px;
      max-width: 680px;
      font-size: clamp(26px, 3.6vw, 38px);
      font-weight: 800;
      line-height: 1.12;
      letter-spacing: -1.3px;
      position: relative;
    }
    .hero__subtitle {
      margin: 0 0 18px;
      max-width: 580px;
      color: rgba(255, 255, 255, 0.78);
      font-size: 14.5px;
      position: relative;
    }
    .searchbig {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      max-width: 690px;
      height: 52px;
      padding: 5px 5px 5px 15px;
      border-radius: 13px;
      background: #ffffff;
      box-shadow: 0 14px 36px rgba(6, 20, 30, 0.28);
    }
    .searchbig__icon {
      color: var(--cc-text-muted);
      flex-shrink: 0;
    }
    .searchbig input {
      border: 0;
      outline: 0;
      flex: 1;
      min-width: 0;
      font-family: var(--cc-font-body);
      font-size: 15px;
      color: var(--cc-text);
      background: transparent;
    }
    .searchbig button {
      height: 42px;
      padding: 0 18px;
      border-radius: 9px;
      white-space: nowrap;
    }
    .suggestions {
      position: relative;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 7px;
      margin-top: 12px;
      font-size: 12.5px;
      color: rgba(255, 255, 255, 0.72);
    }
    .suggestion-chip {
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      border-radius: 99px;
      padding: 4px 12px;
      font-family: var(--cc-font-body);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .suggestion-chip:hover {
      background: rgba(255, 255, 255, 0.18);
      border-color: rgba(255, 255, 255, 0.45);
    }
    .budget-section {
      margin-bottom: 22px;
      scroll-margin-top: 88px;
    }
    .catalog-results {
      scroll-margin-top: 88px;
    }
    .pricepills {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
    }
    .pricepill {
      text-align: left;
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 12px;
      padding: 12px 14px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-family: var(--cc-font-body);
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
    .quickmodes {
      margin-top: 12px;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 10px;
    }
    .quickmodes__label {
      font-size: 11.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--cc-text-muted);
      white-space: nowrap;
    }
    .quickmodes__list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .modepill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 7px 14px;
      border-radius: 99px;
      border: 1px solid var(--cc-border);
      background: var(--cc-surface);
      font-family: var(--cc-font-body);
      font-size: 12.5px;
      font-weight: 700;
      color: var(--cc-text-secondary);
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .modepill__dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--cc-primary);
      flex-shrink: 0;
    }
    .modepill:hover {
      border-color: var(--cc-primary);
      color: var(--cc-text);
    }
    .modepill--highlight {
      border-color: #b7e4cc;
      color: var(--cc-text);
    }
    .modepill.selected {
      background: var(--cc-primary);
      border-color: var(--cc-primary);
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(22, 132, 91, 0.22);
    }
    .modepill.selected .modepill__dot {
      background: #ffffff;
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
      gap: 15px;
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
      .hero {
        padding: 30px 22px 26px;
        border-radius: 18px;
      }
      .searchbig {
        height: auto;
        flex-wrap: wrap;
        padding: 10px 12px;
      }
      .searchbig button {
        width: 100%;
      }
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
  protected readonly selectedBudgetId = signal<string | null>(null);
  protected readonly selectedModeId = signal<string | null>(null);
  protected readonly quickSuggestions = ['Celta', 'Corsa', 'Uno', 'Palio', 'Clio', 'Gol', 'Onix', 'HB20'];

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

  protected readonly quickModes: readonly QuickMode[] = [
    {
      id: 'locomocao-barata',
      label: 'Locomoção barata · até R$ 28 mil',
      highlight: true,
      filters: { maxPrice: 28000, maintenanceTier: 'LOW', sort: 'PRICE_ASC' },
    },
    {
      id: 'primeiro-carro',
      label: 'Melhor 1º carro',
      filters: { usageProfile: 'PRIMEIRO_CARRO', maintenanceTier: 'LOW', sort: 'PRICE_ASC' },
    },
    {
      id: 'manutencao-minima',
      label: 'Menor manutenção',
      filters: { maintenanceTier: 'LOW', sort: 'MAINTENANCE_ASC' },
    },
    {
      id: 'automaticos',
      label: 'Automáticos',
      filters: { transmission: 'AUTOMATIC', sort: 'PRICE_ASC' },
    },
    {
      id: 'familia',
      label: 'Família e espaço',
      filters: { usageProfile: 'FAMILIA', sort: 'PRICE_ASC' },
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
    this.facade.applyFilters(filters);
  }

  protected removeFilterChip(key: string): void {
    const next: Record<string, unknown> = { ...this.facade.criteria() };
    if (key === 'price') {
      delete next['minPrice'];
      delete next['maxPrice'];
      this.selectedBudgetId.set(null);
      if (this.selectedModeId() === 'locomocao-barata') {
        this.selectedModeId.set(null);
      }
    } else {
      delete next[key];
      if (key === 'q') {
        this.heroQuery = '';
      }
      if (
        (key === 'maintenanceTier' && this.selectedModeId() !== 'automaticos' && this.selectedModeId() !== 'familia') ||
        (key === 'usageProfile' && (this.selectedModeId() === 'primeiro-carro' || this.selectedModeId() === 'familia')) ||
        (key === 'transmission' && this.selectedModeId() === 'automaticos')
      ) {
        this.selectedModeId.set(null);
      }
    }
    this.facade.applyFilters(next as Partial<VehicleSearchParams>);
  }

  protected submitHeroSearch(): void {
    this.selectedModeId.set(null);
    const trimmed = this.heroQuery.trim();
    this.facade.applyFilters({ q: trimmed || undefined });
  }

  protected applyQuickSearch(term: string): void {
    this.selectedModeId.set(null);
    this.selectedBudgetId.set(null);
    this.heroQuery = term;
    this.facade.applyFilters({ q: term });
  }

  protected selectBudget(preset: BudgetPreset): void {
    this.selectedModeId.set(null);
    if (this.selectedBudgetId() === preset.id) {
      this.selectedBudgetId.set(null);
      this.facade.applyFilters({ q: this.heroQuery.trim() || undefined });
      return;
    }

    this.selectedBudgetId.set(preset.id);
    this.facade.applyFilters({
      q: this.heroQuery.trim() || undefined,
      minPrice: preset.minPrice,
      maxPrice: preset.maxPrice,
    });
  }

  protected selectQuickMode(mode: QuickMode): void {
    if (this.selectedModeId() === mode.id) {
      this.selectedModeId.set(null);
      this.selectedBudgetId.set(null);
      this.heroQuery = '';
      this.facade.resetFilters();
      return;
    }

    this.selectedModeId.set(mode.id);
    this.selectedBudgetId.set(mode.id === 'locomocao-barata' ? 'up-to-28k' : null);
    this.heroQuery = '';
    this.facade.applyFilters(mode.filters);
    this.document.getElementById('modelos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected resetAll(): void {
    this.heroQuery = '';
    this.selectedBudgetId.set(null);
    this.selectedModeId.set(null);
    this.facade.resetFilters();
  }
}
