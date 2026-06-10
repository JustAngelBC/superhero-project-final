import { Injectable, signal } from '@angular/core';

export type NotifyType = 'success' | 'error' | 'info';

@Injectable({ providedIn: 'root' })
export class NotifyService {
  message = signal<string | null>(null);
  type = signal<NotifyType>('info');
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  show(message: string, type: NotifyType = 'info') {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.message.set(message);
    this.type.set(type);

    this.timeoutId = setTimeout(() => {
      this.message.set(null);
      this.timeoutId = null;
    }, 3600);
  }
}
