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
  templateUrl: './defects-list.component.html',
  styleUrl: './defects-list.component.scss',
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
