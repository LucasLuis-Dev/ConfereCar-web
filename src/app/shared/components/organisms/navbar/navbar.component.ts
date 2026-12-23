import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'cc-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="cc-nav">
      <div class="cc-container cc-nav__inner">
        <a routerLink="/" class="cc-nav__brand">
          <span class="cc-nav__logo" aria-hidden="true">CC</span>
          <span>ConfereCar</span>
        </a>
        <nav class="cc-nav__links" aria-label="Navegação principal">
          <a routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }">
            Catálogo
          </a>
        </nav>
      </div>
    </header>
  `,
  styles: `
    .cc-nav {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--cc-border);
    }
    .cc-nav__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 60px;
    }
    .cc-nav__brand {
      display: inline-flex;
      align-items: center;
      gap: 0.625rem;
      font-size: 1.125rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .cc-nav__logo {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: var(--cc-text);
      color: #ffffff;
      font-size: 0.8125rem;
      font-weight: 800;
    }
    .cc-nav__links a {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--cc-text-muted);
      padding: 0.375rem 0.625rem;
      border-radius: var(--cc-radius-sm);
    }
    .cc-nav__links a.is-active,
    .cc-nav__links a:hover {
      color: var(--cc-primary);
      background: var(--cc-primary-soft);
    }
  `,
})
export class NavbarComponent {}
