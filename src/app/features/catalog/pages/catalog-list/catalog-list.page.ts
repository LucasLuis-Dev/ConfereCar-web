import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { SeoService } from '../../../../core/services/seo.service';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { VehicleCardComponent } from '../../components/vehicle-card/vehicle-card.component';
import { VehicleFiltersComponent } from '../../components/vehicle-filters/vehicle-filters.component';
import { CatalogFacade } from '../../facades/catalog.facade';

@Component({
  selector: 'cc-catalog-list-page',
  standalone: true,
  providers: [CatalogFacade],
  imports: [VehicleFiltersComponent, VehicleCardComponent, SpinnerComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero">
      <p class="hero__eyebrow">Guia prático de usados no Brasil</p>
      <h1 class="hero__title">Escolha seu usado sem surpresas na oficina</h1>
      <p class="hero__subtitle">
        Fichas isoladas por geração e motorização com defeitos crônicos reais, cesta de manutenção
        atualizada, preço justo FIPE e checklist mobile-first para a visita.
      </p>
    </section>

    <cc-vehicle-filters
      [brands]="facade.brands()"
      (filtersChange)="facade.applyFilters($event)"
      (filtersReset)="facade.resetFilters()"
    />

    <section class="catalog-results">
      <div class="catalog-results__header">
        <h2 class="catalog-results__title">Modelos analisados</h2>
        @if (!facade.loading() && !facade.error()) {
          <span class="catalog-results__count">
            {{ facade.totalElements() }} resultado(s)
          </span>
        }
      </div>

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
          description="Ajuste os filtros de preço, câmbio ou perfil de uso para ver outras opções."
        >
          <button type="button" class="cc-btn cc-btn-outline" (click)="facade.resetFilters()">
            Limpar filtros
          </button>
        </cc-empty-state>
      } @else {
        <div class="catalog-grid">
          @for (vehicle of facade.vehicles(); track vehicle.id) {
            <cc-vehicle-card [vehicle]="vehicle" />
          }
        </div>
      }
    </section>
  `,
  styles: `
    .hero {
      margin-bottom: 1.5rem;
    }
    .hero__eyebrow {
      margin: 0 0 0.25rem;
      font-size: 0.8125rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--cc-primary);
    }
    .hero__title {
      margin: 0 0 0.5rem;
      font-size: clamp(1.625rem, 3vw, 2.25rem);
      letter-spacing: -0.025em;
      line-height: 1.15;
    }
    .hero__subtitle {
      margin: 0;
      max-width: 68ch;
      color: var(--cc-text-muted);
      font-size: 1rem;
    }
    .catalog-results {
      margin-top: 2rem;
    }
    .catalog-results__header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin-bottom: 1rem;
    }
    .catalog-results__title {
      margin: 0;
      font-size: 1.25rem;
    }
    .catalog-results__count {
      font-size: 0.875rem;
      color: var(--cc-text-muted);
    }
    .catalog-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
    }
  `,
})
export class CatalogListPage implements OnInit {
  protected readonly facade = inject(CatalogFacade);
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'ConfereCar — Fichas de Carros Usados, Defeitos Crônicos e Manutenção',
      description:
        'Compare carros usados por geração e motorização: defeitos crônicos reais, consumo, cesta de manutenção atualizada e referência FIPE.',
    });
    this.facade.loadInitial();
  }
}
