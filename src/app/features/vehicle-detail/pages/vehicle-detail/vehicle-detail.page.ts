import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  formatFuelTypeLabel,
  formatKmL,
  formatTimingTypeLabel,
  formatTransmissionLabel,
} from '../../../../core/utils/formatters.util';
import { BadgeComponent } from '../../../../shared/components/atoms/badge/badge.component';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { StatCardComponent } from '../../../../shared/components/molecules/stat-card/stat-card.component';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { DefectsListComponent } from '../../components/defects-list/defects-list.component';
import { FipeRangeCardComponent } from '../../components/fipe-range-card/fipe-range-card.component';
import { MaintenanceBasketComponent } from '../../components/maintenance-basket/maintenance-basket.component';
import { VehicleDetailFacade } from '../../facades/vehicle-detail.facade';

@Component({
  selector: 'cc-vehicle-detail-page',
  standalone: true,
  providers: [VehicleDetailFacade],
  imports: [
    RouterLink,
    BadgeComponent,
    SpinnerComponent,
    EmptyStateComponent,
    StatCardComponent,
    MaintenanceTierPipe,
    DefectsListComponent,
    MaintenanceBasketComponent,
    FipeRangeCardComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a routerLink="/">Catálogo</a>
      <span aria-hidden="true">/</span>
      <span>Ficha técnica</span>
    </nav>

    @if (facade.loading()) {
      <cc-spinner label="Carregando ficha completa..." />
    } @else if (facade.error()) {
      <cc-empty-state title="Ficha indisponível" [description]="facade.error()!">
        <a routerLink="/" class="cc-btn cc-btn-primary">Voltar ao catálogo</a>
      </cc-empty-state>
    } @else if (facade.detail(); as detail) {
      <article class="detail">
        <header class="detail__header cc-card">
          <div>
            <span class="detail__brand">{{ detail.summary.brandName }}</span>
            <h1 class="detail__title">{{ detail.summary.displayName }}</h1>
            <div class="detail__badges">
              <cc-badge tone="neutral">{{ formatTransmission(detail.summary.transmission) }}</cc-badge>
              <cc-badge tone="success">{{ detail.summary.maintenanceTier | maintenanceTier }}</cc-badge>
              @if (detail.specs?.fuelType) {
                <cc-badge tone="primary">{{ formatFuel(detail.specs!.fuelType!) }}</cc-badge>
              }
            </div>
          </div>
          <a
            class="cc-btn cc-btn-primary"
            [routerLink]="['/carros', detail.summary.brandSlug, detail.summary.generationSlug, 'checklist']"
          >
            Abrir checklist pré-compra ({{ detail.checklistItems.length }})
          </a>
        </header>

        <section class="detail__stats">
          <cc-stat-card
            label="Consumo urbano real"
            [value]="formatConsumption(detail.realConsumption?.urbanKmL)"
          />
          <cc-stat-card
            label="Consumo estrada real"
            [value]="formatConsumption(detail.realConsumption?.highwayKmL)"
          />
          <cc-stat-card
            label="Potência"
            [value]="detail.specs?.powerHp ? detail.specs!.powerHp + ' cv' : '—'"
          />
          <cc-stat-card
            label="Sincronismo"
            [value]="detail.specs?.timingType ? formatTiming(detail.specs!.timingType!) : '—'"
          />
        </section>

        @if (detail.fipeReference) {
          <cc-fipe-range-card [fipe]="detail.fipeReference" />
        }

        <section class="pros-cons">
          <div class="cc-card">
            <h2 class="section-title pros-title">Pontos positivos</h2>
            <ul class="bullet-list">
              @for (item of detail.pros; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          </div>
          <div class="cc-card">
            <h2 class="section-title cons-title">Pontos de atenção</h2>
            <ul class="bullet-list">
              @for (item of detail.cons; track item) {
                <li>{{ item }}</li>
              }
            </ul>
          </div>
        </section>

        <cc-defects-list [defects]="detail.chronicDefects" />

        @if (detail.maintenanceBasket) {
          <cc-maintenance-basket [basket]="detail.maintenanceBasket" />
        }
      </article>
    }
  `,
  styles: `
    .breadcrumb {
      display: flex;
      gap: 0.5rem;
      font-size: 0.875rem;
      color: var(--cc-text-muted);
      margin-bottom: 1rem;
    }
    .breadcrumb a { color: var(--cc-primary); font-weight: 600; }
    .detail { display: flex; flex-direction: column; gap: 1.25rem; }
    .detail__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .detail__brand {
      font-size: 0.8125rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--cc-text-muted);
    }
    .detail__title { margin: 0.125rem 0 0.625rem; font-size: clamp(1.375rem, 2.5vw, 1.875rem); }
    .detail__badges { display: flex; flex-wrap: wrap; gap: 0.375rem; }
    .detail__stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 0.875rem;
    }
    .pros-cons {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 1rem;
    }
    .section-title { margin: 0 0 0.75rem; font-size: 1.125rem; }
    .pros-title { color: var(--cc-success); }
    .cons-title { color: var(--cc-warning); }
    .bullet-list { margin: 0; padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem; }
  `,
})
export class VehicleDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  protected readonly facade = inject(VehicleDetailFacade);

  protected readonly formatTransmission = formatTransmissionLabel;
  protected readonly formatFuel = formatFuelTypeLabel;
  protected readonly formatTiming = formatTimingTypeLabel;
  protected readonly formatConsumption = formatKmL;

  ngOnInit(): void {
    const brandSlug = this.route.snapshot.paramMap.get('brandSlug') ?? '';
    const generationSlug = this.route.snapshot.paramMap.get('generationSlug') ?? '';
    this.facade.load(brandSlug, generationSlug);
  }
}
