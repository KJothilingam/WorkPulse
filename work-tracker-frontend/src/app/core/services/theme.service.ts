import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'wt-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly dark = signal(false);

  constructor() {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark') {
        this.dark.set(true);
      }
    }
    this.apply();
  }

  toggle(): void {
    this.dark.update((v) => !v);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, this.dark() ? 'dark' : 'light');
    }
    this.apply();
  }

  private apply(): void {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', this.dark());
    }
  }
}
