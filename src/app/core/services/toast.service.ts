import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type ToastTone = 'success' | 'info' | 'warning';

export interface ToastMessage {
  readonly id: number;
  readonly text: string;
  readonly tone: ToastTone;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer: ReturnType<typeof setTimeout> | null = null;
  private seq = 0;

  private readonly currentSignal = signal<ToastMessage | null>(null);
  readonly current = this.currentSignal.asReadonly();

  show(text: string, tone: ToastTone = 'success', durationMs = 3200): void {
    this.clearTimer();
    this.seq += 1;
    this.currentSignal.set({ id: this.seq, text, tone });

    if (this.isBrowser && durationMs > 0) {
      this.timer = setTimeout(() => {
        this.currentSignal.set(null);
        this.timer = null;
      }, durationMs);
    }
  }

  dismiss(): void {
    this.clearTimer();
    this.currentSignal.set(null);
  }

  private clearTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
