import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FooterComponent } from '../../organisms/footer/footer.component';
import { NavbarComponent } from '../../organisms/navbar/navbar.component';

@Component({
  selector: 'cc-page-shell',
  standalone: true,
  imports: [NavbarComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-shell.component.html',
  styleUrl: './page-shell.component.scss',
})
export class PageShellComponent {}
