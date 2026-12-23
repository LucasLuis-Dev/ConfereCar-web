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
    @if (facade.loading()) {
      <cc-spinner label="Carregando checklist..." />
    } @else if (facade.error()) {
      <cc-empty-state title="Checklist indisponível" [description]="facade.error()!">
        <a routerLink="/" class="cc-btn cc-btn-primary">Voltar ao catálogo</a>
      </cc-empty-state>
    } @else if (facade.checklist(); as checklist) {
      <header class="checklist-header cc-card">
        <div class="checklist-header__top">
          <div>
            <a
              class="back-link"
              [routerLink]="['/carros', checklist.brandSlug, checklist.generationSlug]"
            >
              ← Voltar para a ficha técnica
            </a>
            <h1 class="checklist-header__title">Checklist Pré-Compra</h1>
            <p class="checklist-header__subtitle">{{ checklist.displayName }}</p>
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
          <div class="progress__meta">
            <span>Progresso salvo no celular</span>
            <strong>{{ facade.checkedCount() }}/{{ facade.totalItems() }} ({{ facade.progressPercent() }}%)</strong>
          </div>
          <div class="progress__track" role="progressbar" [attr.aria-valuenow]="facade.progressPercent()" aria-valuemin="0" aria-valuemax="100">
            <div class="progress__bar" [style.width.%]="facade.progressPercent()"></div>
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
  `,
  styles: `
    .checklist-header { margin-bottom: 1.25rem; }
    .checklist-header__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .back-link { display: inline-block; font-size: 0.875rem; font-weight: 600; color: var(--cc-primary); margin-bottom: 0.375rem; }
    .checklist-header__title { margin: 0; font-size: 1.5rem; }
    .checklist-header__subtitle { margin: 0.125rem 0 0; color: var(--cc-text-muted); }
    .progress { margin-top: 1.125rem; }
    .progress__meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.875rem;
      margin-bottom: 0.375rem;
    }
    .progress__track {
      height: 10px;
      border-radius: 999px;
      background: var(--cc-surface-muted);
      overflow: hidden;
    }
    .progress__bar {
      height: 100%;
      background: var(--cc-success);
      transition: width 0.2s ease;
    }
    .checklist-groups { display: flex; flex-direction: column; gap: 1rem; }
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
