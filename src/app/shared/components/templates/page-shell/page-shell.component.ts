import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FooterComponent } from '../../organisms/footer/footer.component';
import { NavbarComponent } from '../../organisms/navbar/navbar.component';

@Component({
  selector: 'cc-page-shell',
  standalone: true,
  imports: [NavbarComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-shell">
      <cc-navbar />
      <main class="cc-shell__main">
        <div class="cc-container">
          <ng-content />
        </div>
      </main>
      <cc-footer />
    </div>
  `,
  styles: `
    .cc-shell {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
    }
    .cc-shell__main {
      flex: 1;
      padding: 1.75rem 0 2rem;
    }
  `,
})
export class PageShellComponent {}
