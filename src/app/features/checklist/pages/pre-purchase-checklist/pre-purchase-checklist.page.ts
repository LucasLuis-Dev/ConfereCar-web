import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { EmptyStateComponent } from '../../../../shared/components/molecules/empty-state/empty-state.component';
import { ChecklistGroupComponent } from '../../components/checklist-group/checklist-group.component';
import { ChecklistFacade } from '../../facades/checklist.facade';

@Component({
  selector: 'cc-pre-purchase-checklist-page',
  standalone: true,
  providers: [ChecklistFacade],
  imports: [RouterLink, SpinnerComponent, EmptyStateComponent, ChecklistGroupComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-container cc-page-pad">
    @if (facade.loading()) {
      <cc-spinner label="Carregando checklist..." />
    } @else if (facade.error()) {
      <cc-empty-state title="Checklist indisponível" [description]="facade.error()!">
        <a routerLink="/" class="cc-btn cc-btn-primary">Voltar ao catálogo</a>
      </cc-empty-state>
    } @else if (facade.checklist(); as checklist) {
      <header class="checkhero">
        <div class="checkhero__top">
          <div>
            <a
              class="back-link"
              [routerLink]="['/carros', checklist.brandSlug, checklist.generationSlug]"
            >
              ← Voltar ao Raio-X
            </a>
            <h1>Inspeção do veículo</h1>
            <p class="checkhero__subtitle">{{ checklist.displayName }}</p>
          </div>
          <button
            type="button"
            class="cc-btn cc-btn-outline"
            [disabled]="facade.checkedCount() === 0"
            (click)="facade.resetProgress()"
          >
            Reiniciar
          </button>
        </div>

        <div class="progress">
          <div
            class="progressline"
            role="progressbar"
            [attr.aria-valuenow]="facade.progressPercent()"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div class="progressline__fill" [style.width.%]="facade.progressPercent()"></div>
          </div>
          <div class="progress__meta">
            <span>{{ facade.checkedCount() }} de {{ facade.totalItems() }} itens verificados</span>
            <strong>{{ facade.progressPercent() }}%</strong>
          </div>
        </div>
      </header>

      <div class="checklist-groups">
        @for (group of facade.groups(); track group.category) {
          <cc-checklist-group
            [group]="group"
            [checkedIds]="facade.checkedIds()"
            (itemToggle)="facade.toggleItem($event)"
          />
        }
      </div>
    }
    </div>
  `,
  styles: `
    .checkhero {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 16px;
      padding: 22px;
      margin-bottom: 18px;
    }
    .checkhero__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }
    .back-link {
      display: inline-block;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--cc-primary);
      margin-bottom: 6px;
    }
    .back-link:hover { text-decoration: underline; }
    .checkhero h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.6px;
    }
    .checkhero__subtitle {
      margin: 2px 0 0;
      color: var(--cc-text-muted);
      font-size: 13.5px;
    }
    .progress {
      margin-top: 18px;
    }
    .progressline {
      height: 8px;
      border-radius: 99px;
      background: var(--cc-divider);
      overflow: hidden;
    }
    .progressline__fill {
      height: 100%;
      background: var(--cc-primary);
      border-radius: 99px;
      transition: width 0.2s ease;
    }
    .progress__meta {
      margin-top: 8px;
      display: flex;
      justify-content: space-between;
      font-size: 12.5px;
      color: var(--cc-text-muted);
    }
    .progress__meta strong {
      color: var(--cc-primary);
      font-family: var(--cc-font-display);
      font-weight: 800;
    }
    .checklist-groups {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
  `,
})
export class PrePurchaseChecklistPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  protected readonly facade = inject(ChecklistFacade);

  ngOnInit(): void {
    const brandSlug = this.route.snapshot.paramMap.get('brandSlug') ?? '';
    const generationSlug = this.route.snapshot.paramMap.get('generationSlug') ?? '';
    this.seo.updatePage({
      title: `Checklist Pré-Compra — ${generationSlug} | ConfereCar`,
      description: 'Roteiro prático mobile-first para inspecionar o veículo usado durante a visita.',
    });
    this.facade.load(brandSlug, generationSlug);
  }
}
