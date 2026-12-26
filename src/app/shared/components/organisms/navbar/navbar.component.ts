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
import { BrandLogoComponent } from '../../atoms/brand-logo/brand-logo.component';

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
