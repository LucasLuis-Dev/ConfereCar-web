import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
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
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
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
    BadgeComponent,
    SpinnerComponent,
    EmptyStateComponent,
    StatCardComponent,
    BrlCurrencyPipe,
    MaintenanceTierPipe,
    DefectsListComponent,
    MaintenanceBasketComponent,
    FipeRangeCardComponent,
    OwnerReviewsComponent,
    ReviewVideosComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-container cc-page-pad">
    @if (facade.loading()) {
      <cc-spinner label="Carregando Raio-X completo..." />
    } @else if (facade.error()) {
      <cc-empty-state title="Ficha indisponível" [description]="facade.error()!">
        <a routerLink="/" class="cc-btn cc-btn-primary">Voltar ao catálogo</a>
      </cc-empty-state>
    } @else if (facade.detail(); as detail) {
      <div class="detail-top">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a routerLink="/">Início</a>
          <span>›</span>
          <a [routerLink]="['/']" [queryParams]="{ q: detail.summary.brandName }">{{ detail.summary.brandName }}</a>
          <span>›</span>
          <span>{{ detail.summary.modelName }}</span>
          <span>›</span>
          <strong>{{ detail.summary.yearStart }}–{{ detail.summary.yearEnd }}</strong>
        </nav>
      </div>

      <article class="detail">
        <header class="carhero">
          <div class="carhero__media">
            @if (detail.summary.thumbnailUrl) {
              <img
                [src]="detail.summary.thumbnailUrl"
                [alt]="detail.summary.brandName + ' ' + detail.summary.displayName"
              />
            } @else {
              <div class="carhero__placeholder" aria-hidden="true">
                <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
                  <circle cx="7" cy="17" r="2"/>
                  <path d="M9 17h6"/>
                  <circle cx="17" cy="17" r="2"/>
                </svg>
                <span>{{ detail.summary.brandName }} {{ detail.summary.modelName }}</span>
              </div>
            }
            <span class="carhero__caption">Raio-X técnico verificado</span>
          </div>

          <div class="overview">
            <span class="overview__eyebrow">✓ RAIO-X VERIFICADO</span>
            <h1>{{ detail.summary.brandName }} {{ detail.summary.displayName }}</h1>
            <p class="overview__meta">
              @if (detail.summary.engineCode) {
                <span>Motor {{ detail.summary.engineCode }}</span>
              }
              @if (detail.specs?.powerHp) {
                <span>{{ detail.summary.engineCode ? ' · ' : '' }}{{ detail.specs!.powerHp }} cv</span>
              }
              @if (detail.specs?.trunkCapacityLiters) {
                <span> · Porta-malas {{ detail.specs!.trunkCapacityLiters }}L</span>
              }
            </p>

            <div class="overview__pills">
              <cc-badge tone="success">{{ detail.summary.maintenanceTier | maintenanceTier }}</cc-badge>
              <cc-badge tone="primary">Câmbio {{ formatTransmission(detail.summary.transmission) }}</cc-badge>
              @if (detail.specs?.fuelType) {
                <cc-badge tone="warning">{{ formatFuel(detail.specs!.fuelType!) }}</cc-badge>
              }
            </div>

            <div class="bigscore">
              <div class="bigscore__ring">
                {{ formatOwnerRating(detail.summary.ownerRating, detail.chronicDefects.length) }}
              </div>
              <div>
                <strong>{{ detail.summary.ownerRating !== null ? 'Nota dos donos' : 'Pontos críticos mapeados' }}</strong>
                <span>
                  {{ detail.ownerReviews.length === 1 ? '1 avaliação real' : detail.ownerReviews.length + ' avaliações reais' }} e
                  {{ detail.chronicDefects.length === 1 ? '1 crônico mapeado' : detail.chronicDefects.length + ' crônicos mapeados' }}
                </span>
              </div>
            </div>

            <p class="overview__fipe">
              FIPE: <strong>{{ detail.summary.fipePriceBrl | brlCurrency }}</strong>
            </p>

            <div class="overview__actions">
              <button type="button" class="cc-btn cc-btn-primary" (click)="scrollToSection('precos')">
                Comparar preços de mercado
              </button>
              <a
                class="cc-btn cc-btn-outline"
                [routerLink]="['/carros', detail.summary.brandSlug, detail.summary.generationSlug, 'checklist']"
              >
                Abrir checklist ({{ detail.checklistItems.length }})
              </a>
            </div>
          </div>
        </header>

        <nav class="anchornav" aria-label="Seções da ficha">
          <button type="button" [class.active]="activeTab() === 'precos'" (click)="scrollToSection('precos')">Preços</button>
          <button type="button" [class.active]="activeTab() === 'pecas'" (click)="scrollToSection('pecas')">Peças</button>
          <button type="button" [class.active]="activeTab() === 'defeitos'" (click)="scrollToSection('defeitos')">Defeitos &amp; qualidades</button>
          <button type="button" [class.active]="activeTab() === 'reviews'" (click)="scrollToSection('reviews')">Reviews</button>
          <button type="button" [class.active]="activeTab() === 'videos'" (click)="scrollToSection('videos')">Vídeos</button>
          <button type="button" [class.active]="activeTab() === 'consumo'" (click)="scrollToSection('consumo')">Consumo</button>
          <a
            [routerLink]="['/carros', detail.summary.brandSlug, detail.summary.generationSlug, 'checklist']"
          >
            Checklist ({{ detail.checklistItems.length }})
          </a>
        </nav>

        @if (detail.fipeReference) {
          <cc-fipe-range-card [fipe]="detail.fipeReference" />
        }

        @if (detail.maintenanceBasket) {
          <cc-maintenance-basket
            [basket]="detail.maintenanceBasket"
            [fipePriceBrl]="detail.fipeReference?.fipePriceBrl ?? detail.summary.fipePriceBrl"
          />
        }

        <section id="defeitos">
          <div class="cc-section-head">
            <div>
              <h2>Qualidades vs. defeitos crônicos</h2>
              <p>O que costuma agradar os donos e o que exigir atenção antes de fechar negócio.</p>
            </div>
          </div>

          <div class="columns">
            <section class="qualitypanel">
              <h3 class="panel-title">
                <span class="panel-icon" aria-hidden="true">✓</span>
                Pontos fortes
              </h3>
              <ul class="quality-list">
                @for (pro of detail.pros; track pro) {
                  <li>
                    <span class="quality-check" aria-hidden="true">✓</span>
                    <span>{{ pro }}</span>
                  </li>
                }
              </ul>

              @if (detail.cons.length > 0) {
                <h4 class="sub-title">Pontos de atenção</h4>
                <ul class="cons-list">
                  @for (con of detail.cons; track con) {
                    <li>{{ con }}</li>
                  }
                </ul>
              }
            </section>

            <cc-defects-list [defects]="detail.chronicDefects" />
          </div>
        </section>

        @if (detail.reviewConsensus || detail.ownerReviews.length > 0) {
          <cc-owner-reviews
            [consensus]="detail.reviewConsensus"
            [reviews]="detail.ownerReviews"
          />
        }

        @if (detail.reviewVideos.length > 0) {
          <cc-review-videos [videos]="detail.reviewVideos" />
        }

        <section id="consumo">
          <div class="cc-section-head">
            <div>
              <h2>Consumo real e ficha resumida</h2>
              <p>{{ detail.realConsumption?.notes ?? 'Médias reportadas por proprietários em uso real.' }}</p>
            </div>
          </div>

          <div class="stats-grid">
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
          </div>
        </section>

        <section class="checklist-cta cc-card">
          <div>
            <h2>Vai visitar este carro?</h2>
            <p>
              Leve o checklist interativo com {{ detail.checklistItems.length }} pontos específicos
              do {{ detail.summary.modelName }} e marque direto pelo celular.
            </p>
          </div>
          <a
            class="cc-btn cc-btn-primary"
            [routerLink]="['/carros', detail.summary.brandSlug, detail.summary.generationSlug, 'checklist']"
          >
            Abrir checklist pré-compra →
          </a>
        </section>
      </article>
    }
    </div>
  `,
  styles: `
    .detail-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
    }
    .breadcrumb {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 12.5px;
      color: var(--cc-text-muted);
    }
    .breadcrumb a:hover { color: var(--cc-primary); }
    .breadcrumb strong { color: var(--cc-text); }
    .detail { display: flex; flex-direction: column; gap: 28px; }
    .carhero {
      display: grid;
      grid-template-columns: 1.02fr 0.98fr;
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 18px;
      overflow: hidden;
    }
    .carhero__media {
      position: relative;
      min-height: 315px;
      background: linear-gradient(135deg, #102c3d 0%, #1c475f 65%, #16845b 145%);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .carhero__media img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .carhero__placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      color: rgba(255, 255, 255, 0.88);
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 18px;
    }
    .carhero__caption {
      position: absolute;
      bottom: 14px;
      left: 14px;
      background: rgba(16, 44, 61, 0.8);
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      padding: 5px 11px;
      border-radius: 8px;
    }
    .overview {
      padding: 26px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .overview__eyebrow {
      align-self: flex-start;
      background: var(--cc-primary-soft);
      color: var(--cc-primary);
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      padding: 4px 10px;
      border-radius: 99px;
    }
    .overview h1 {
      margin: 0;
      font-size: clamp(22px, 2.8vw, 31px);
      font-weight: 800;
      letter-spacing: -1px;
      line-height: 1.15;
    }
    .overview__meta { margin: -4px 0 0; font-size: 13px; color: var(--cc-text-muted); }
    .overview__pills { display: flex; flex-wrap: wrap; gap: 6px; }
    .bigscore {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
    }
    .bigscore__ring {
      width: 55px;
      height: 55px;
      border-radius: 50%;
      border: 4px solid var(--cc-ring);
      display: grid;
      place-items: center;
      font-family: var(--cc-font-display);
      font-size: 18px;
      font-weight: 800;
      color: var(--cc-primary);
      flex-shrink: 0;
    }
    .bigscore strong { display: block; font-size: 13.5px; }
    .bigscore span { font-size: 12px; color: var(--cc-text-muted); }
    .overview__fipe {
      margin: 0;
      font-family: var(--cc-font-display);
      font-size: 18px;
      font-weight: 800;
    }
    .overview__actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
    .anchornav {
      position: sticky;
      top: 72px;
      z-index: 30;
      display: flex;
      align-items: center;
      gap: 6px;
      overflow-x: auto;
      padding: 10px 0;
      background: rgba(245, 248, 250, 0.93);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--cc-border);
      margin-top: -10px;
    }
    .anchornav a,
    .anchornav button {
      display: inline-flex;
      align-items: center;
      height: 34px;
      line-height: 1;
      border: 0;
      background: transparent;
      font-family: var(--cc-font-body);
      cursor: pointer;
      padding: 0 14px;
      border-radius: 99px;
      font-size: 13px;
      font-weight: 700;
      color: var(--cc-text-secondary);
      white-space: nowrap;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .anchornav a:hover,
    .anchornav a.active,
    .anchornav button:hover,
    .anchornav button.active {
      background: var(--cc-blue-soft);
      color: var(--cc-blue);
    }
    .columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .qualitypanel {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 15px;
      padding: 20px;
    }
    .panel-title {
      margin: 0 0 14px;
      font-size: 16px;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .panel-icon {
      display: grid;
      place-items: center;
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: var(--cc-primary-soft);
      color: var(--cc-primary);
      font-size: 13px;
    }
    .quality-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .quality-list li {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 13.5px;
    }
    .quality-check {
      width: 22px;
      height: 22px;
      border-radius: 6px;
      background: var(--cc-primary-soft);
      color: var(--cc-primary);
      display: grid;
      place-items: center;
      font-size: 11px;
      font-weight: 800;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .sub-title {
      margin: 18px 0 8px;
      font-size: 13px;
      font-weight: 800;
      color: var(--cc-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .cons-list {
      margin: 0;
      padding-left: 18px;
      font-size: 13px;
      color: var(--cc-text-secondary);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    .checklist-cta {
      background: var(--cc-blue-soft);
      border-color: var(--cc-blue-panel);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .checklist-cta h2 { margin: 0 0 4px; font-size: 18px; font-weight: 800; color: var(--cc-text); }
    .checklist-cta p { margin: 0; font-size: 13.5px; color: var(--cc-text-secondary); }
    @media (max-width: 900px) {
      .carhero { grid-template-columns: 1fr; }
      .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 650px) {
      .columns { grid-template-columns: 1fr; }
      .anchornav { top: 108px; }
    }
  `,
})
export class VehicleDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);
  protected readonly facade = inject(VehicleDetailFacade);

  protected readonly activeTab = signal('precos');
  protected readonly formatTransmission = formatTransmissionLabel;
  protected readonly formatFuel = formatFuelTypeLabel;
  protected readonly formatTiming = formatTimingTypeLabel;
  protected readonly formatConsumption = formatKmL;

  ngOnInit(): void {
    const brandSlug = this.route.snapshot.paramMap.get('brandSlug') ?? '';
    const generationSlug = this.route.snapshot.paramMap.get('generationSlug') ?? '';
    this.facade.load(brandSlug, generationSlug);
  }

  protected scrollToSection(sectionId: string): void {
    this.activeTab.set(sectionId);
    this.document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected formatOwnerRating(rating: number | null, fallbackCount: number): string {
    return rating !== null ? rating.toFixed(1).replace('.', ',') : String(fallbackCount);
  }
}
