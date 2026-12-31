import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';

@Component({
  selector: 'cc-vehicle-detail-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vehicle-detail-skeleton.component.html',
  styleUrl: './vehicle-detail-skeleton.component.scss',
})
export class VehicleDetailSkeletonComponent implements OnInit {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);

  protected readonly slowLoading = signal(false);
  protected readonly specPlaceholders = [0, 1, 2, 3, 4, 5, 6, 7] as const;

  ngOnInit(): void {
    if (!this.isBrowser) {
      return;
    }

    const timer = setTimeout(() => {
      this.slowLoading.set(true);
    }, 5000);

    this.destroyRef.onDestroy(() => {
      clearTimeout(timer);
    });
  }
}
