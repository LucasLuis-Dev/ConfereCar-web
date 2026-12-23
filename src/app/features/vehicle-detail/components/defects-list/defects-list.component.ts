import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { formatDefectSeverityLabel } from '../../../../core/utils/formatters.util';
import { BadgeComponent, BadgeTone } from '../../../../shared/components/atoms/badge/badge.component';
import { DefectSeverity } from '../../../../shared/models/vehicle-enums.model';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { ChronicDefect } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-defects-list',
  standalone: true,
  imports: [BadgeComponent, BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-card defects">
      <h2 class="section-title">Defeitos crônicos conhecidos</h2>
      @if (defects().length === 0) {
        <p class="muted">Nenhum defeito crônico recorrente registrado até o momento.</p>
      } @else {
        <ul class="defects__list">
          @for (defect of defects(); track defect.id) {
            <li class="defect-item">
              <div class="defect-item__header">
                <h3>{{ defect.title }}</h3>
                <cc-badge [tone]="severityTone(defect.severity)">
                  Gravidade {{ severityLabel(defect.severity) }}
                </cc-badge>
              </div>
              <p class="defect-item__desc">{{ defect.description }}</p>
              <div class="defect-item__meta">
                <span>Recorrência: <strong>{{ (defect.recurrenceScore * 100).toFixed(0) }}%</strong></span>
                <span>Relatos: <strong>{{ defect.sourceCount }} fontes</strong></span>
                @if (defect.estimatedRepairCostBrl !== null) {
                  <span>Reparo estimado: <strong>{{ defect.estimatedRepairCostBrl | brlCurrency }}</strong></span>
                }
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .section-title { margin: 0 0 1rem; font-size: 1.1875rem; }
    .muted { margin: 0; color: var(--cc-text-muted); }
    .defects__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
    }
    .defect-item {
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius-sm);
      padding: 1rem;
      background: var(--cc-bg);
    }
    .defect-item__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .defect-item__header h3 { margin: 0; font-size: 1rem; }
    .defect-item__desc { margin: 0.5rem 0 0.75rem; color: var(--cc-text-muted); font-size: 0.9375rem; }
    .defect-item__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      font-size: 0.8125rem;
      color: var(--cc-text-muted);
    }
  `,
})
export class DefectsListComponent {
  readonly defects = input.required<readonly ChronicDefect[]>();

  protected severityLabel(severity: DefectSeverity): string {
    return formatDefectSeverityLabel(severity);
  }

  protected severityTone(severity: DefectSeverity): BadgeTone {
    switch (severity) {
      case 'CRITICAL':
      case 'HIGH':
        return 'danger';
      case 'MEDIUM':
        return 'warning';
      case 'LOW':
        return 'neutral';
    }
  }
}
