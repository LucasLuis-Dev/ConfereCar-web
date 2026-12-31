import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CompareStateService } from '../../../../core/services/compare-state.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'cc-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastComponent {
  protected readonly toast = inject(ToastService);
  protected readonly compareState = inject(CompareStateService);
}
