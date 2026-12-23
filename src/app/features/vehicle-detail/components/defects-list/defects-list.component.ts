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
    <section class="issuepanel">
      <h3 class="panel-title">
        <span class="panel-icon" aria-hidden="true">⚠</span>
        Defeitos crônicos
      </h3>

      @if (defects().length === 0) {
        <p class="empty-msg">Nenhum defeito crônico recorrente registrado até o momento.</p>
      } @else {
        <ul class="issue-list">
          @for (defect of defects(); track defect.id) {
            <li class="issue">
              <div class="issue__head">
                <h4>{{ defect.title }}</h4>
                <cc-badge [tone]="recurrenceTone(defect.recurrenceScore)">
                  {{ recurrenceLabel(defect.recurrenceScore) }}
                </cc-badge>
              </div>
              <p class="issue__desc">{{ defect.description }}</p>
              <div class="issue__meta">
                <span>Gravidade {{ severityLabel(defect.severity) }}</span>
                <span>{{ defect.sourceCount }} relatos</span>
                @if (defect.estimatedRepairCostBrl !== null) {
                  <span class="issue__chip">
                    Reparo médio {{ defect.estimatedRepairCostBrl | brlCurrency }}
                  </span>
                }
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .issuepanel {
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
      color: var(--cc-text);
    }
    .panel-icon {
      display: grid;
      place-items: center;
      width: 26px;
      height: 26px;
      border-radius: 8px;
      background: var(--cc-amber-soft);
      color: var(--cc-amber);
      font-size: 13px;
    }
    .empty-msg {
      margin: 0;
      color: var(--cc-text-muted);
      font-size: 13.5px;
    }
    .issue-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .issue {
      background: var(--cc-amber-card);
      border: 1px solid var(--cc-amber-border);
      border-radius: 11px;
      padding: 14px 15px;
    }
    .issue__head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      flex-wrap: wrap;
    }
    .issue__head h4 {
      margin: 0;
      font-family: var(--cc-font-display);
      font-size: 14px;
      font-weight: 800;
      color: var(--cc-text);
    }
    .issue__desc {
      margin: 6px 0 10px;
      font-size: 13px;
      color: var(--cc-amber-text);
    }
    .issue__meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--cc-amber-text);
    }
    .issue__chip {
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid var(--cc-amber-border);
      border-radius: 99px;
      padding: 2px 9px;
      color: var(--cc-text);
    }
  `,
})
export class DefectsListComponent {
  readonly defects = input.required<readonly ChronicDefect[]>();

  protected severityLabel(severity: DefectSeverity): string {
    return formatDefectSeverityLabel(severity);
  }

  protected recurrenceLabel(score: number): string {
    if (score >= 0.75) {
      return 'Recorrência Alta';
    }
    if (score >= 0.45) {
      return 'Recorrência Média';
    }
    return 'Recorrência Baixa';
  }

  protected recurrenceTone(score: number): BadgeTone {
    if (score >= 0.75) {
      return 'warning';
    }
    return 'primary';
  }
}
