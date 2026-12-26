import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FooterComponent } from '../../organisms/footer/footer.component';
import { CompareBarComponent } from '../../organisms/compare-bar/compare-bar.component';
import { NavbarComponent } from '../../organisms/navbar/navbar.component';

@Component({
  selector: 'cc-page-shell',
  standalone: true,
  imports: [NavbarComponent, FooterComponent, CompareBarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-shell.component.html',
  styleUrl: './page-shell.component.scss',
})
export class PageShellComponent {}
