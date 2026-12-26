import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'cc-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './spinner.component.html',
  styleUrl: './spinner.component.scss',
})
export class SpinnerComponent {
  readonly label = input('Carregando...');
}
