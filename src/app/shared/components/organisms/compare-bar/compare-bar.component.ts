import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { CompareStateService } from '../../../../core/services/compare-state.service';
import { getShortVehicleName } from '../../../../features/compare/models/compare.model';

@Component({
  selector: 'cc-compare-bar',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './compare-bar.component.html',
  styleUrl: './compare-bar.component.scss',
})
export class CompareBarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly compareState = inject(CompareStateService);

  private readonly currentUrl = signal('');

  protected readonly hiddenOnRoute = computed(() => {
    const path = this.currentUrl().split('?')[0].split('#')[0];
    return (
      path === '/comparar' ||
      path.startsWith('/comparar/') ||
      path === '/descobrir-carro' ||
      path.startsWith('/descobrir-carro/') ||
      path.endsWith('/checklist')
    );
  });

  protected readonly visible = computed(
    () => !this.hiddenOnRoute() && (this.compareState.count() > 0 || Boolean(this.compareState.limitNotice())),
  );

  ngOnInit(): void {
    this.currentUrl.set(this.router.url);
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((e) => this.currentUrl.set(e.urlAfterRedirects));
  }

  protected chipLabel(brandName?: string, modelName?: string, fallback?: string): string {
    return getShortVehicleName(brandName, modelName, fallback);
  }

  protected queryParams(): { carros: string } {
    return { carros: this.compareState.getQueryParam() };
  }
}
