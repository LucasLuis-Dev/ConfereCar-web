import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OwnerReview } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-owner-reviews',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './owner-reviews.component.html',
  styleUrl: './owner-reviews.component.scss',
})
export class OwnerReviewsComponent {
  readonly consensus = input<string | null>(null);
  readonly reviews = input<readonly OwnerReview[]>([]);

  protected formatRating(value: number): string {
    return value.toFixed(1).replace('.', ',');
  }
}
