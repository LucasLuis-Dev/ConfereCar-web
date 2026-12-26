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
  templateUrl: './pre-purchase-checklist.page.html',
  styleUrl: './pre-purchase-checklist.page.scss',
})
export class PrePurchaseChecklistPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  protected readonly facade = inject(ChecklistFacade);

  ngOnInit(): void {
    const brandSlug = this.route.snapshot.paramMap.get('brandSlug') ?? '';
    const generationSlug = this.route.snapshot.paramMap.get('generationSlug') ?? '';
    this.seo.updatePage({
      title: `Checklist Pré-Compra: ${generationSlug} | ConfereCar`,
      description: 'Roteiro prático mobile-first para inspecionar o veículo usado durante a visita.',
    });
    this.facade.load(brandSlug, generationSlug);
  }
}
