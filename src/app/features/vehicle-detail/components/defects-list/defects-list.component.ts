import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { formatDefectSeverityLabel } from '../../../../core/utils/formatters.util';
import { DefectSeverity } from '../../../../shared/models/vehicle-enums.model';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { ChronicDefect } from '../../models/vehicle-detail.model';

@Component({
  selector: 'cc-defects-list',
  standalone: true,
  imports: [BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="cc-panel-card defects-card" id="defeitos">
      <div class="cc-panel-head">
        <span class="cc-panel-icon" aria-hidden="true">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </span>
        <h2>Defeitos crônicos</h2>
      </div>
      <p class="defects-card__lead">
        Pontos recorrentes para investigar na vistoria antes de fechar negócio.
      </p>

      @if (defects().length === 0) {
        <p class="empty-msg">Nenhum defeito crônico recorrente registrado até o momento.</p>
      } @else {
        <ul class="issue-list">
          @for (defect of defects(); track defect.id) {
            <li class="issue">
              <div class="issue__head">
                <h3>{{ defect.title }}</h3>
                <span class="severity-pill" [class]="severityClass(defect.severity)">
                  {{ severityLabel(defect.severity) }}
                </span>
              </div>
              <p class="issue__desc">{{ defect.description }}</p>
              <div class="issue__meta">
                <span>Recorrência: <strong>{{ recurrenceLabel(defect.recurrenceScore) }}</strong></span>
                @if (defect.estimatedRepairCostBrl !== null) {
                  <span>
                    Reparo estimado: <strong>{{ defect.estimatedRepairCostBrl | brlCurrency }}</strong>
                  </span>
                }
                <span>
                  {{ defect.sourceCount === 1 ? '1 fonte verificada' : defect.sourceCount + ' fontes verificadas' }}
                </span>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .defects-card__lead {
      margin: 6px 0 18px;
      font-size: 13px;
      color: var(--cc-text-muted);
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
      gap: 12px;
    }
    .issue {
      background: #ffffff;
      border: 1px solid #e6edf2;
      border-radius: 12px;
      padding: 16px 20px;
    }
    .issue__head {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .issue__head h3 {
      margin: 0;
      font-family: var(--cc-font-display);
      font-size: 15px;
      font-weight: 800;
      color: #0d2430;
    }
    .severity-pill {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
    }
    .severity-pill.is-low {
      background: #e8f6ef;
      color: #147a52;
    }
    .severity-pill.is-medium {
      background: #fff3db;
      color: #9e5d10;
    }
    .severity-pill.is-high {
      background: #fdecec;
      color: #bd5350;
    }
    .issue__desc {
      margin: 8px 0 10px;
      font-size: 13.5px;
      color: #475569;
      line-height: 1.5;
    }
    .issue__meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 12.5px;
      color: var(--cc-text-muted);
    }
    .issue__meta strong {
      color: #0d2430;
      font-weight: 700;
    }
  `,
})
export class DefectsListComponent {
  readonly defects = input.required<readonly ChronicDefect[]>();

  protected severityLabel(severity: DefectSeverity): string {
    return formatDefectSeverityLabel(severity);
  }

  protected severityClass(severity: DefectSeverity): string {
    switch (severity) {
      case 'LOW':
        return 'is-low';
      case 'MEDIUM':
        return 'is-medium';
      case 'HIGH':
      case 'CRITICAL':
        return 'is-high';
    }
  }

  protected recurrenceLabel(score: number): string {
    if (score >= 0.75) {
      return 'Alta';
    }
    if (score >= 0.45) {
      return 'Média';
    }
    return 'Baixa';
  }
}
