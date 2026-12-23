import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OwnerReview } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-owner-reviews',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="reviews-section" id="reviews">
      <div class="cc-section-head">
        <div>
          <h2>Reviews e opiniões da comunidade</h2>
          <p>Relatos reais de proprietários reunidos de vídeos, fóruns e avaliações.</p>
        </div>
      </div>

      @if (consensus()) {
        <div class="review-summary">
          <div class="review-summary__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#e64c49">
              <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/>
            </svg>
          </div>
          <div class="review-summary__body">
            <h3>Consenso dos reviews (YouTube &amp; Fóruns)</h3>
            <p>{{ consensus() }}</p>
            <span class="review-summary__note">Síntese editorial · não substitui inspeção presencial</span>
          </div>
        </div>
      }

      @if (reviews().length > 0) {
        <div class="reviews-grid">
          @for (review of reviews(); track review.id) {
            <article class="review-card">
              <div class="review-card__top">
                <span class="review-card__rating">
                  <span class="star" aria-hidden="true">★</span>
                  {{ formatRating(review.rating) }}
                </span>
                @if (review.sourceUrl) {
                  <a
                    [href]="review.sourceUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="review-card__source review-card__source--link"
                  >
                    Fonte: {{ review.sourcePlatform }} ↗
                  </a>
                } @else {
                  <span class="review-card__source">{{ review.sourcePlatform }}</span>
                }
              </div>
              <blockquote class="review-card__quote">“{{ review.quote }}”</blockquote>
              <footer class="review-card__foot">
                <span>{{ review.authorLabel }}</span>
                <span class="helpful">♡ {{ review.helpfulCount }}</span>
              </footer>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .review-summary {
      background: #edf3ff;
      border: 1px solid #dce6ff;
      border-radius: 15px;
      padding: 18px 20px;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      margin-bottom: 14px;
    }
    .review-summary__icon {
      width: 42px;
      height: 42px;
      border-radius: 11px;
      background: #ffffff;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(52, 88, 189, 0.08);
    }
    .review-summary__body h3 {
      margin: 0 0 4px;
      font-size: 15px;
      font-weight: 800;
      color: var(--cc-text);
    }
    .review-summary__body p {
      margin: 0 0 8px;
      font-size: 13.5px;
      color: var(--cc-text-secondary);
      line-height: 1.5;
    }
    .review-summary__note {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--cc-blue);
    }
    .reviews-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
    }
    .review-card {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 13px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .review-card__top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .review-card__rating {
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 13.5px;
      color: var(--cc-text);
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .star { color: var(--cc-gold); }
    .review-card__source {
      font-size: 11px;
      font-weight: 700;
      color: var(--cc-blue);
      background: var(--cc-blue-soft);
      padding: 3px 8px;
      border-radius: 99px;
      text-decoration: none;
    }
    .review-card__source--link:hover {
      background: #d7e3ff;
      text-decoration: underline;
    }
    .review-card__quote {
      margin: 0;
      font-size: 13.5px;
      color: var(--cc-text);
      line-height: 1.5;
      flex: 1;
    }
    .review-card__foot {
      padding-top: 10px;
      border-top: 1px solid var(--cc-divider);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11.5px;
      color: var(--cc-text-muted);
    }
    .helpful { font-weight: 700; color: var(--cc-text-secondary); }
    @media (max-width: 900px) {
      .reviews-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 650px) {
      .reviews-grid {
        grid-template-columns: 1fr;
      }
      .review-summary {
        flex-direction: column;
      }
    }
  `,
})
export class OwnerReviewsComponent {
  readonly consensus = input<string | null>(null);
  readonly reviews = input<readonly OwnerReview[]>([]);

  protected formatRating(value: number): string {
    return value.toFixed(1).replace('.', ',');
  }
}
