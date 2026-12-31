import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { BrandLogoComponent } from '../../atoms/brand-logo/brand-logo.component';
import { CompareStateService } from '../../../../core/services/compare-state.service';

@Component({
  selector: 'cc-navbar',
  standalone: true,
  imports: [RouterLink, BrandLogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly compareState = inject(CompareStateService);

  protected readonly guideLinks = [
    {
      path: '/guia-de-compra',
      label: 'Guia de compra',
      description: 'Do orçamento à vistoria presencial',
      icon: 'doc' as const,
    },
    {
      path: '/guia-de-motores',
      label: 'Guia de motores',
      description: 'Famílias de motores e pontos críticos',
      icon: 'engine' as const,
    },
    {
      path: '/guia-de-cambios',
      label: 'Guia de câmbios',
      description: 'Quais comprar e quais evitar',
      icon: 'gearbox' as const,
    },
  ] as const;

  protected readonly currentPath = signal('/');
  protected readonly isHome = signal(true);
  protected readonly isScrolled = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly guidesOpen = signal(false);
  protected readonly mobileGuidesOpen = signal(false);
  protected readonly isGuideRoute = computed(() =>
    this.guideLinks.some((g) => this.currentPath().startsWith(g.path)),
  );

  constructor() {
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
      }
    });

    this.destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.document.body.style.overflow = '';
      }
    });
  }

  ngOnInit(): void {
    this.syncRouteState(this.router.url);
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.syncRouteState(event.urlAfterRedirects);
        this.syncScrollState();
        this.menuOpen.set(false);
        this.guidesOpen.set(false);
      });
    this.syncScrollState();
  }

  @HostListener('window:scroll')
  protected onWindowScroll(): void {
    this.syncScrollState();
  }

  @HostListener('window:resize')
  protected onWindowResize(): void {
    if (isPlatformBrowser(this.platformId) && window.innerWidth > 820 && this.menuOpen()) {
      this.menuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    this.menuOpen.set(false);
    this.guidesOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    if (!this.guidesOpen()) {
      return;
    }
    const target = event.target as Node | null;
    const dropdown = this.host.nativeElement.querySelector('.cc-nav-dropdown');
    if (dropdown && target && !dropdown.contains(target)) {
      this.guidesOpen.set(false);
    }
  }

  protected toggleMenu(): void {
    const next = !this.menuOpen();
    this.menuOpen.set(next);
    if (next && this.isGuideRoute()) {
      this.mobileGuidesOpen.set(true);
    }
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
    this.guidesOpen.set(false);
  }

  protected toggleGuides(event: Event): void {
    event.stopPropagation();
    this.guidesOpen.update((open) => !open);
  }

  protected closeGuides(): void {
    this.guidesOpen.set(false);
  }

  protected toggleMobileGuides(): void {
    this.mobileGuidesOpen.update((open) => !open);
  }

  private syncRouteState(url: string): void {
    const path = url.split('?')[0].split('#')[0];
    this.currentPath.set(path || '/');
    this.isHome.set(path === '/' || path === '');
  }

  private syncScrollState(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.isScrolled.set(window.scrollY > 16);
    }
  }

  protected scrollToTopIfHome(event: Event): void {
    this.closeMenu();
    if (this.isHome() && isPlatformBrowser(this.platformId)) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  protected scrollIfHome(event: Event, sectionId: string): void {
    this.closeMenu();
    if (this.isHome()) {
      const target = this.document.getElementById(sectionId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
}
