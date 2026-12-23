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
  template: `
    <section class="videos-section" id="videos">
      <div class="cc-section-head">
        <div>
          <h2>Vídeos de avaliação e opinião dos canais</h2>
          <p>Assista às análises completas dos principais canais automotivos e confira o veredito de cada um.</p>
        </div>
      </div>

      <div class="videos-grid">
        @for (video of videos(); track video.id) {
          <article class="video-card">
            <div class="video-card__media">
              @if (activeVideoId() === video.youtubeVideoId && safeEmbedUrl(video.youtubeVideoId); as embedUrl) {
                <iframe
                  [src]="embedUrl"
                  [title]="video.title"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowfullscreen
                  loading="lazy"
                ></iframe>
              } @else {
                <button
                  type="button"
                  class="video-poster"
                  (click)="playVideo(video.youtubeVideoId)"
                  [attr.aria-label]="'Reproduzir vídeo: ' + video.title"
                >
                  <img
                    [src]="'https://i.ytimg.com/vi/' + video.youtubeVideoId + '/hqdefault.jpg'"
                    [alt]="video.title"
                    loading="lazy"
                  />
                  <span class="play-btn" aria-hidden="true">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </span>
                </button>
              }
            </div>

            <div class="video-card__body">
              <div class="video-card__meta">
                <span class="channel-pill">{{ video.channelName }}</span>
                <cc-badge [tone]="verdictTone(video.verdict)">
                  {{ verdictLabel(video.verdict) }}
                </cc-badge>
              </div>

              <h3 class="video-card__title">{{ video.title }}</h3>

              <div class="channel-opinion">
                <span class="channel-opinion__label">Opinião do canal</span>
                <p>{{ video.channelOpinion }}</p>
              </div>

              <a
                class="yt-link"
                [href]="'https://www.youtube.com/watch?v=' + video.youtubeVideoId"
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir no YouTube ↗
              </a>
            </div>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    .videos-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
    }
    .video-card {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: box-shadow 0.18s ease, transform 0.18s ease;
    }
    .video-card:hover {
      box-shadow: var(--cc-shadow);
      transform: translateY(-2px);
    }
    .video-card__media {
      position: relative;
      aspect-ratio: 16 / 9;
      background: #0f172a;
      overflow: hidden;
    }
    .video-card__media iframe {
      width: 100%;
      height: 100%;
      border: 0;
      display: block;
    }
    .video-poster {
      position: relative;
      width: 100%;
      height: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      display: block;
    }
    .video-poster img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.2s ease, opacity 0.2s ease;
    }
    .video-poster:hover img {
      transform: scale(1.03);
      opacity: 0.92;
    }
    .play-btn {
      position: absolute;
      inset: 50% auto auto 50%;
      transform: translate(-50%, -50%);
      width: 60px;
      height: 44px;
      border-radius: 12px;
      background: rgba(230, 76, 73, 0.94);
      color: #ffffff;
      display: grid;
      place-items: center;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35);
      transition: transform 0.15s ease, background-color 0.15s ease;
    }
    .video-poster:hover .play-btn {
      background: #e64c49;
      transform: translate(-50%, -50%) scale(1.06);
    }
    .video-card__body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex: 1;
    }
    .video-card__meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .channel-pill {
      font-size: 11.5px;
      font-weight: 800;
      color: var(--cc-text);
      background: var(--cc-surface-muted);
      border: 1px solid var(--cc-border);
      padding: 3px 9px;
      border-radius: 99px;
    }
    .video-card__title {
      margin: 0;
      font-size: 14px;
      font-weight: 800;
      line-height: 1.3;
      color: var(--cc-text);
    }
    .channel-opinion {
      background: #f5f8fa;
      border: 1px solid var(--cc-border);
      border-radius: 10px;
      padding: 10px 12px;
      flex: 1;
    }
    .channel-opinion__label {
      display: block;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--cc-blue);
      margin-bottom: 4px;
    }
    .channel-opinion p {
      margin: 0;
      font-size: 12.5px;
      color: var(--cc-text-secondary);
      line-height: 1.45;
    }
    .yt-link {
      align-self: flex-start;
      font-size: 12px;
      font-weight: 700;
      color: var(--cc-primary);
    }
    .yt-link:hover {
      text-decoration: underline;
    }
    @media (max-width: 960px) {
      .videos-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 650px) {
      .videos-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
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
