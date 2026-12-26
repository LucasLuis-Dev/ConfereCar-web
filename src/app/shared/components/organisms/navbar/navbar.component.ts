import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'cc-navbar',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="topbar"
      [class.topbar--scrolled]="isScrolled()"
      [class.topbar--light]="!isHome()"
    >
      <div class="cc-container topbar__inner">
        <a routerLink="/" class="brand" aria-label="ConfereCar início">
          <svg
            class="brand__icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <span class="brand__text">ConfereCar<span class="brand__dot">.</span></span>
        </a>

        <nav class="navlinks" aria-label="Navegação principal">
          <a routerLink="/" (click)="scrollToTopIfHome($event)">Descobrir</a>
          <a routerLink="/" fragment="orcamento" (click)="scrollIfHome($event, 'orcamento')">
            Orçamento
          </a>
          <a routerLink="/" fragment="modelos" (click)="scrollIfHome($event, 'modelos')">
            Mais buscados
          </a>
          <a routerLink="/guia-de-compra">Guia de compra</a>
          <a routerLink="/guia-de-motores">Guia de motores</a>
        </nav>
      </div>
    </header>
  `,
  styles: `
    :host {
      display: contents;
    }
    .topbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 50;
      background: rgba(13, 36, 48, 0.32);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border-bottom: none;
      transition: background-color 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
    }
    .topbar--scrolled {
      background: rgba(13, 36, 48, 0.56);
      box-shadow: 0 8px 28px rgba(5, 16, 24, 0.18);
    }
    .topbar--light {
      background: rgba(255, 255, 255, 0.88);
      border-bottom: 1px solid #e6edf2;
      box-shadow: none;
    }
    .topbar--light.topbar--scrolled {
      background: rgba(255, 255, 255, 0.94);
      box-shadow: 0 6px 22px rgba(13, 36, 48, 0.06);
    }
    .topbar__inner {
      height: 68px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      color: #ffffff;
      flex-shrink: 0;
    }
    .brand__icon {
      color: #ffffff;
      opacity: 0.94;
      transition: color 0.2s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .brand:hover .brand__icon {
      transform: scale(1.08) rotate(-5deg);
    }
    .brand__text {
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 19px;
      letter-spacing: -0.5px;
      color: #ffffff;
      transition: color 0.2s ease;
    }
    .brand__dot {
      color: var(--cc-mint);
      transition: color 0.2s ease;
    }
    .topbar--light .brand__icon {
      color: var(--cc-primary);
    }
    .topbar--light .brand__text {
      color: #0d2430;
    }
    .topbar--light .brand__dot {
      color: var(--cc-primary);
    }
    .navlinks {
      display: flex;
      align-items: center;
      gap: 26px;
    }
    .navlinks a {
      position: relative;
      font-size: 13.5px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.82);
      white-space: nowrap;
      padding: 4px 0;
      transition: color 0.18s ease;
    }
    .navlinks a::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -2px;
      height: 2px;
      border-radius: 999px;
      background: var(--cc-mint);
      transform: scaleX(0);
      transform-origin: center;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease;
    }
    .navlinks a:hover::after {
      transform: scaleX(1);
    }
    .navlinks a:hover {
      color: #ffffff;
    }
    .topbar--light .navlinks a {
      color: #334155;
    }
    .topbar--light .navlinks a::after {
      background: var(--cc-primary);
    }
    .topbar--light .navlinks a:hover {
      color: #0d2430;
    }
    @media (max-width: 650px) {
      .navlinks {
        gap: 16px;
      }
      .navlinks a {
        font-size: 12.5px;
      }
      .topbar__inner {
        height: 60px;
      }
    }
  `,
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly isHome = signal(true);
  protected readonly isScrolled = signal(false);

  ngOnInit(): void {
    this.syncRouteState(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.syncRouteState(event.urlAfterRedirects);
        this.syncScrollState();
      });
    this.syncScrollState();
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.syncScrollState();
  }

  private syncRouteState(url: string): void {
    const path = url.split('?')[0].split('#')[0];
    this.isHome.set(path === '/' || path === '');
  }

  private syncScrollState(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled.set(window.scrollY > 16);
    }
  }

  protected scrollToTopIfHome(event: Event): void {
    if (this.isHome() && isPlatformBrowser(this.platformId)) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  protected scrollIfHome(event: Event, sectionId: string): void {
    if (this.isHome()) {
      const target = this.document.getElementById(sectionId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
}
