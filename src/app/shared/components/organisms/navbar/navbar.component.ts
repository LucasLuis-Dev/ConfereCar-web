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
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'cc-navbar',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="topbar" [class.topbar--scrolled]="isScrolled()">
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
      background: rgba(13, 36, 48, 0.72);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      transition: background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
    }
    .topbar--scrolled {
      background: rgba(13, 36, 48, 0.86);
      border-bottom-color: rgba(255, 255, 255, 0.12);
      box-shadow: 0 8px 28px rgba(5, 16, 24, 0.28);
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
    }
    .brand__text {
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 19px;
      letter-spacing: -0.5px;
      color: #ffffff;
    }
    .brand__dot {
      color: var(--cc-mint);
    }
    .navlinks {
      display: flex;
      align-items: center;
      gap: 26px;
    }
    .navlinks a {
      font-size: 13.5px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.82);
      white-space: nowrap;
      transition: color 0.15s ease;
    }
    .navlinks a:hover {
      color: #ffffff;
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

  protected readonly isScrolled = signal(false);

  ngOnInit(): void {
    this.syncScrollState();
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.syncScrollState();
  }

  private syncScrollState(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled.set(window.scrollY > 16);
    }
  }

  protected scrollToTopIfHome(event: Event): void {
    const path = this.router.url.split('?')[0].split('#')[0];
    if ((path === '/' || path === '') && isPlatformBrowser(this.platformId)) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  protected scrollIfHome(event: Event, sectionId: string): void {
    const path = this.router.url.split('?')[0].split('#')[0];
    if (path === '/' || path === '') {
      const target = this.document.getElementById(sectionId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
}
