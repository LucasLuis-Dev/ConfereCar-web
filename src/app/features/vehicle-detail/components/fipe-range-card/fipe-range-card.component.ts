import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { FipeReferenceSnapshot } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-fipe-range-card',
  standalone: true,
  imports: [BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fipe-range-card.component.html',
  styleUrl: './fipe-range-card.component.scss',
})
export class FipeRangeCardComponent {
  readonly fipe = input.required<FipeReferenceSnapshot>();
  readonly hasHistory = input<boolean>(false);

  protected scrollToHistory(event: Event): void {
    const target = document.getElementById('historico-fipe');
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
