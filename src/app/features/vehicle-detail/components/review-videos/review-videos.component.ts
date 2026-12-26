import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BadgeComponent, BadgeTone } from '../../../../shared/components/atoms/badge/badge.component';
import { ReviewVideo, VideoVerdict } from '../../models/vehicle-detail.model';

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

@Component({
  selector: 'cc-review-videos',
  standalone: true,
  imports: [BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './review-videos.component.html',
  styleUrl: './review-videos.component.scss',
})
export class ReviewVideosComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly videos = input.required<readonly ReviewVideo[]>();
  protected readonly activeVideoId = signal<string | null>(null);

  protected playVideo(videoId: string): void {
    if (VIDEO_ID_PATTERN.test(videoId)) {
      this.activeVideoId.set(videoId);
    }
  }

  protected safeEmbedUrl(videoId: string): SafeResourceUrl | null {
    if (!VIDEO_ID_PATTERN.test(videoId)) {
      return null;
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`,
    );
  }

  protected verdictLabel(verdict: VideoVerdict): string {
    switch (verdict) {
      case 'RECOMENDADO':
        return 'Recomendado';
      case 'COM_RESSALVAS':
        return 'Com ressalvas';
      case 'CAUTELA':
        return 'Cautela';
    }
  }

  protected verdictTone(verdict: VideoVerdict): BadgeTone {
    switch (verdict) {
      case 'RECOMENDADO':
        return 'success';
      case 'COM_RESSALVAS':
        return 'warning';
      case 'CAUTELA':
        return 'danger';
    }
  }
}
