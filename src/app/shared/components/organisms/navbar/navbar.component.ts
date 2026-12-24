import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'cc-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="topbar" [class.topbar--transparent]="isTransparent()">
      <div class="cc-container topbar__inner">
        <a routerLink="/" class="brand" aria-label="ConfereCar início">
          <span class="brand__mark" aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </span>
          <span class="brand__text">Confere<span class="brand__accent">Car</span></span>
        </a>

        <form class="navsearch" (ngSubmit)="onSearch()" role="search">
          <svg class="navsearch__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="search"
            name="q"
            [(ngModel)]="query"
            placeholder="Buscar marca ou modelo"
            aria-label="Buscar marca ou modelo"
          />
        </form>

        <nav class="navlinks" aria-label="Navegação principal">
          <a routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }">
            Descobrir
          </a>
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
    .topbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 40;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--cc-border);
      box-shadow: 0 4px 18px rgba(16, 44, 61, 0.06);
      transition: background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
    }
    .topbar--transparent {
      background: transparent;
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
      border-bottom-color: transparent;
      box-shadow: none;
    }
    .topbar__inner {
      min-height: 72px;
      display: flex;
      align-items: center;
      gap: 24px;
      padding-top: 8px;
      padding-bottom: 8px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .brand__mark {
      width: 34px;
      height: 34px;
      border-radius: 11px;
      background: var(--cc-primary);
      color: #ffffff;
      display: grid;
      place-items: center;
    }
    .brand__text {
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 21px;
      letter-spacing: -0.8px;
      color: var(--cc-text);
      transition: color 0.25s ease;
    }
    .brand__accent {
      color: var(--cc-primary);
      transition: color 0.25s ease;
    }
    .topbar--transparent .brand__text {
      color: #ffffff;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
    }
    .topbar--transparent .brand__accent {
      color: var(--cc-mint);
    }
    .navsearch {
      flex: 1;
      max-width: 290px;
      height: 40px;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px;
      border-radius: 11px;
      border: 1px solid var(--cc-border);
      background: var(--cc-surface);
      transition: border-color 0.15s ease, box-shadow 0.15s ease, opacity 0.2s ease, transform 0.2s ease;
    }
    .topbar--transparent .navsearch {
      opacity: 0;
      pointer-events: none;
      transform: translateY(-4px);
    }
    .navsearch:focus-within {
      border-color: var(--cc-primary);
      box-shadow: 0 0 0 3px var(--cc-primary-soft);
    }
    .navsearch__icon {
      color: var(--cc-text-muted);
      flex-shrink: 0;
    }
    .navsearch input {
      border: 0;
      outline: 0;
      width: 100%;
      font-family: var(--cc-font-body);
      font-size: 13.5px;
      color: var(--cc-text);
      background: transparent;
    }
    .navlinks {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-left: auto;
    }
    .navlinks a {
      position: relative;
      padding: 6px 0;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--cc-text-secondary);
      white-space: nowrap;
      transition: color 0.2s ease;
    }
    .navlinks a::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 2px;
      border-radius: 2px;
      background: var(--cc-primary);
      transform: scaleX(0);
      transform-origin: center;
      transition: transform 0.18s ease, background-color 0.2s ease;
    }
    .navlinks a:hover,
    .navlinks a.is-active {
      color: var(--cc-primary);
    }
    .navlinks a:hover::after,
    .navlinks a.is-active::after {
      transform: scaleX(1);
    }
    .topbar--transparent .navlinks a {
      color: rgba(255, 255, 255, 0.88);
      text-shadow: 0 1px 8px rgba(0, 0, 0, 0.28);
    }
    .topbar--transparent .navlinks a:hover,
    .topbar--transparent .navlinks a.is-active {
      color: #ffffff;
    }
    .topbar--transparent .navlinks a::after {
      background: #ffffff;
    }
    @media (max-width: 900px) {
      .navlinks {
        display: none;
      }
      .navsearch {
        margin-left: auto;
      }
    }
    @media (max-width: 650px) {
      .topbar__inner {
        flex-wrap: wrap;
        gap: 10px;
      }
      .navsearch {
        order: 3;
        max-width: 100%;
        flex-basis: 100%;
        margin-left: 0;
      }
      .topbar--transparent .navsearch {
        display: none;
      }
    }
  `,
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  protected query = '';

  private readonly isHome = signal(false);
  private readonly isScrolled = signal(false);
  protected readonly isTransparent = computed(() => this.isHome() && !this.isScrolled());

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
      this.isScrolled.set(window.scrollY > 24);
    }
  }

  protected onSearch(): void {
    const trimmed = this.query.trim();
    this.router.navigate(['/'], {
      queryParams: trimmed ? { q: trimmed } : {},
    });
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
