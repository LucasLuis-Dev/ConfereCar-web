import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  formatFuelTypeLabel,
  formatKmL,
  formatTimingTypeLabel,
  formatTransmissionLabel,
} from '../../../../core/utils/formatters.util';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { DefectsListComponent } from '../../components/defects-list/defects-list.component';
import { FipeRangeCardComponent } from '../../components/fipe-range-card/fipe-range-card.component';
import { MaintenanceBasketComponent } from '../../components/maintenance-basket/maintenance-basket.component';
import { OwnerReviewsComponent } from '../../components/owner-reviews/owner-reviews.component';
import { ReviewVideosComponent } from '../../components/review-videos/review-videos.component';
import { VehicleDetailFacade } from '../../facades/vehicle-detail.facade';

@Component({
  selector: 'cc-vehicle-detail-page',
  standalone: true,
  providers: [VehicleDetailFacade],
  imports: [
    RouterLink,
    SpinnerComponent,
    EmptyStateComponent,
    ScrollRevealDirective,
    MaintenanceTierPipe,
    DefectsListComponent,
    MaintenanceBasketComponent,
    FipeRangeCardComponent,
    OwnerReviewsComponent,
    ReviewVideosComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-detail-page">
      <div class="cc-container cc-page-pad">
        @if (facade.loading()) {
          <cc-spinner label="Carregando Raio-X completo..." />
        } @else if (facade.error()) {
          <cc-empty-state title="Ficha indisponível" [description]="facade.error()!">
            <a routerLink="/" class="cc-btn cc-btn-primary">Voltar ao catálogo</a>
          </cc-empty-state>
        } @else if (facade.detail(); as detail) {
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a routerLink="/" class="breadcrumb__root">Descobrir</a>
            <span>›</span>
            <strong>{{ detail.summary.brandName }} {{ detail.summary.modelName }}</strong>
          </nav>

          <article class="detail">
            <header class="carhero cc-panel-card">
              <div class="carhero__media">
                @if (detail.summary.thumbnailUrl) {
                  <img
                    [src]="detail.summary.thumbnailUrl"
                    [alt]="detail.summary.brandName + ' ' + detail.summary.displayName"
                  />
                } @else {
                  <div class="carhero__placeholder">
                    <span>{{ detail.summary.brandName }} {{ detail.summary.modelName }}</span>
                  </div>
                }
              </div>

              <div class="overview">
                <span class="overview__eyebrow">RAIO-X DO VEÍCULO</span>
                <h1>{{ detail.summary.brandName }} {{ detail.summary.modelName }}</h1>
                <p class="overview__subtitle">{{ versionLabel(detail.summary.displayName, detail.summary.modelName, detail.summary.engineCode) }}</p>

                <div class="overview__meta">
                  <span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="18" rx="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {{ detail.summary.yearStart }}–{{ detail.summary.yearEnd }}
                  </span>
                  <span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="5" cy="6" r="2" />
                      <circle cx="12" cy="6" r="2" />
                      <circle cx="19" cy="6" r="2" />
                      <path d="M5 8v8M12 8v8M19 8v4H5" />
                    </svg>
                    {{ formatTransmission(detail.summary.transmission) }}
                  </span>
                  <span class="tier-pill" [class]="'tier-pill--' + detail.summary.maintenanceTier.toLowerCase()">
                    {{ detail.summary.maintenanceTier | maintenanceTier }}
                  </span>
                </div>

                <a
                  class="cc-btn cc-btn-primary overview__cta"
                  [routerLink]="['/carros', detail.summary.brandSlug, detail.summary.generationSlug, 'checklist']"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                  Abrir checklist de inspeção →
                </a>
                <p class="overview__note">
                  Leve esta lista com {{ detail.checklistItems.length }} itens para conferir o carro durante a visita.
                </p>
              </div>
            </header>

            <div class="cc-bento-top">
              <section class="cc-panel-card" ccReveal>
                <div class="cc-panel-head">
                  <span class="cc-panel-icon" aria-hidden="true">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="5" cy="6" r="2" />
                      <circle cx="12" cy="6" r="2" />
                      <circle cx="19" cy="6" r="2" />
                      <path d="M5 8v8M12 8v8M19 8v4H5" />
                    </svg>
                  </span>
                  <h2>Ficha técnica e consumo</h2>
                </div>

                <div class="cc-specs-grid">
                  <div class="cc-spec-tile">
                    <span>Cilindrada</span>
                    <strong>{{ formatDisplacement(detail.specs?.displacementCc) }}</strong>
                  </div>
                  <div class="cc-spec-tile">
                    <span>Potência</span>
                    <strong>{{ detail.specs?.powerHp ? detail.specs!.powerHp + ' cv' : '-' }}</strong>
                  </div>
                  <div class="cc-spec-tile">
                    <span>Torque</span>
                    <strong>{{ formatTorque(detail.specs?.torqueKgfm) }}</strong>
                  </div>
                  <div class="cc-spec-tile">
                    <span>Combustível</span>
                    <strong>{{ detail.specs?.fuelType ? formatFuel(detail.specs!.fuelType!) : '-' }}</strong>
                  </div>
                  <div class="cc-spec-tile">
                    <span>Sincronismo</span>
                    <strong>{{ detail.specs?.timingType ? formatTiming(detail.specs!.timingType!) : '-' }}</strong>
                  </div>
                  <div class="cc-spec-tile">
                    <span>Porta-malas</span>
                    <strong>{{ detail.specs?.trunkCapacityLiters ? detail.specs!.trunkCapacityLiters + ' L' : '-' }}</strong>
                  </div>
                  <div class="cc-spec-tile">
                    <span>Urbano (gasolina)</span>
                    <strong>{{ formatConsumption(detail.realConsumption?.urbanKmL) }}</strong>
                  </div>
                  <div class="cc-spec-tile">
                    <span>Rodoviário (gasolina)</span>
                    <strong>{{ formatConsumption(detail.realConsumption?.highwayKmL) }}</strong>
                  </div>
                </div>

                <p class="cc-specs-note">
                  {{ detail.realConsumption?.notes ?? 'Consumo estimado para comparação. O valor real varia conforme trajeto, condução e estado do carro.' }}
                </p>
              </section>

              @if (detail.fipeReference) {
                <cc-fipe-range-card [fipe]="detail.fipeReference" />
              }
            </div>

            <section class="cc-panel-card" ccReveal>
              <div class="cc-panel-head">
                <span class="cc-panel-icon" aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="4" y1="9" x2="20" y2="9" />
                    <line x1="4" y1="15" x2="20" y2="15" />
                    <circle cx="9" cy="9" r="2" />
                    <circle cx="15" cy="15" r="2" />
                  </svg>
                </span>
                <h2>Prós e contras</h2>
              </div>

              <div class="cc-proscons-grid">
                <div class="cc-pc-box cc-pc-box--pros">
                  <h3>Pontos fortes</h3>
                  <ul>
                    @for (pro of detail.pros; track pro) {
                      <li>{{ pro }}</li>
                    }
                  </ul>
                </div>

                <div class="cc-pc-box cc-pc-box--cons">
                  <h3>Pontos de atenção</h3>
                  <ul>
                    @for (con of detail.cons; track con) {
                      <li>{{ con }}</li>
                    }
                  </ul>
                </div>
              </div>
            </section>

            <cc-defects-list [defects]="detail.chronicDefects" ccReveal />

            @if (detail.maintenanceBasket) {
              <cc-maintenance-basket
                ccReveal
                [basket]="detail.maintenanceBasket"
                [fipePriceBrl]="detail.fipeReference?.fipePriceBrl ?? detail.summary.fipePriceBrl"
              />
            }

            @if (detail.reviewConsensus || detail.ownerReviews.length > 0) {
              <cc-owner-reviews
                ccReveal
                [consensus]="detail.reviewConsensus"
                [reviews]="detail.ownerReviews"
              />
            }

            @if (detail.reviewVideos.length > 0) {
              <cc-review-videos ccReveal [videos]="detail.reviewVideos" />
            }
          </article>
        }
      </div>
    </div>
  `,
  styles: `
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 13px;
      color: var(--cc-text-muted);
      margin-bottom: 16px;
    }
    .breadcrumb__root {
      color: var(--cc-primary);
      font-weight: 700;
    }
    .breadcrumb__root:hover {
      text-decoration: underline;
    }
    .breadcrumb strong {
      color: #0d2430;
    }
    .detail {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .carhero {
      padding: 0;
      overflow: hidden;
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      align-items: stretch;
    }
    .carhero__media {
      background: #e9eef2;
      min-height: 290px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .carhero__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .carhero__placeholder {
      color: var(--cc-text-muted);
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 18px;
    }
    .overview {
      padding: 34px 36px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 10px;
    }
    .overview__eyebrow {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--cc-primary);
    }
    .overview h1 {
      margin: 0;
      font-size: clamp(28px, 3vw, 36px);
      font-weight: 800;
      letter-spacing: -1px;
      line-height: 1.1;
      color: #0d2430;
    }
    .overview__subtitle {
      margin: 0;
      font-size: 15px;
      color: var(--cc-text-secondary);
    }
    .overview__meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;
      margin: 6px 0 8px;
      font-size: 13px;
      color: var(--cc-text-secondary);
    }
    .overview__meta span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .tier-pill {
      padding: 4px 11px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
    }
    .tier-pill--low {
      background: #e8f6ef;
      color: #147a52;
    }
    .tier-pill--medium {
      background: #fff3db;
      color: #9e5d10;
    }
    .tier-pill--high {
      background: #fdecec;
      color: #bd5350;
    }
    .overview__cta {
      align-self: flex-start;
      border-radius: 10px;
      padding: 12px 20px;
    }
    .overview__note {
      margin: 2px 0 0;
      font-size: 12.5px;
      color: var(--cc-text-muted);
    }
    @media (max-width: 900px) {
      .carhero {
        grid-template-columns: 1fr;
      }
      .overview {
        padding: 24px 22px;
      }
    }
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

  protected versionLabel(displayName: string, modelName: string, engineCode: string | null): string {
    const clean = displayName.replace(/\s*\(\d{4}[–-]\d{4}\)\s*$/, '').trim();
    const stripped = clean.startsWith(modelName) ? clean.slice(modelName.length).trim() : clean;
    if (stripped && engineCode && !stripped.toLowerCase().includes(engineCode.toLowerCase())) {
      return `${stripped} · ${engineCode}`;
    }
    return stripped || (engineCode ? `Motor ${engineCode}` : '');
  }

  protected formatDisplacement(cc: number | null | undefined): string {
    if (!cc) return '-';
    return `${cc.toLocaleString('pt-BR')} cm³`;
  }

  protected formatTorque(kgfm: number | null | undefined): string {
    if (!kgfm) return '-';
    return `${kgfm.toFixed(1).replace('.', ',')} kgfm`;
  }
}
