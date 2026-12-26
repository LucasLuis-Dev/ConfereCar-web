import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'cc-brand-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './brand-logo.component.html',
  styleUrl: './brand-logo.component.scss',
})
export class BrandLogoComponent {
  readonly variant = input<'light' | 'dark'>('dark');
  readonly size = input<'sm' | 'md'>('md');
}
