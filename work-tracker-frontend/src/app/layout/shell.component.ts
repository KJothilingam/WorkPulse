import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ThemeService } from '../core/services/theme.service';
import { HolidayListDialogComponent } from '../components/holiday-list-dialog/holiday-list-dialog.component';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDialogModule,
  ],
  template: `
    <div
      class="flex h-screen min-h-0 flex-col bg-ds-canvas transition-colors duration-300 dark:bg-ds-canvas-dark"
    >
      <mat-toolbar
        class="app-shell__toolbar sticky top-0 z-20 flex !h-auto min-h-14 shrink-0 flex-col items-stretch gap-2 !bg-ds-primary !py-3 text-white shadow-md md:flex-row md:items-center md:gap-0 md:!py-2"
      >
        <!-- Row 1: brand + utilities -->
        <div class="flex w-full min-w-0 items-center justify-between gap-2 md:w-auto md:justify-start">
          <a
            routerLink="/dashboard"
            class="shrink-0 text-lg font-bold tracking-tight text-white no-underline hover:text-white hover:underline"
          >
            Work Tracker
          </a>
          <div class="flex shrink-0 items-center gap-0.5">
            <button
              mat-icon-button
              type="button"
              (click)="openHolidayList()"
              aria-label="Holiday list"
              class="nav-icon-btn !text-white"
            >
              <mat-icon class="!text-white">event_available</mat-icon>
            </button>
            <button
              mat-icon-button
              type="button"
              (click)="theme.toggle()"
              [attr.aria-label]="theme.dark() ? 'Switch to light mode' : 'Switch to dark mode'"
              class="nav-icon-btn !text-white"
            >
              <mat-icon class="!text-white">{{ theme.dark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
            </button>
            <button
              mat-icon-button
              type="button"
              [matMenuTriggerFor]="profileMenu"
              aria-label="Profile menu"
              class="nav-icon-btn !text-white"
            >
              <mat-icon class="!text-white">account_circle</mat-icon>
            </button>
            <mat-menu #profileMenu="matMenu" xPosition="before">
              <div class="px-4 py-3 text-sm">
                <p class="m-0 font-medium text-slate-900 dark:text-slate-100">Signed in</p>
                <p class="mt-1 mb-0 text-xs text-slate-500 dark:text-slate-400">
                  {{ auth.user() ?? '—' }}
                </p>
              </div>
              <button mat-menu-item type="button" (click)="logout()">
                <mat-icon>logout</mat-icon>
                <span>Sign out</span>
              </button>
            </mat-menu>
          </div>
        </div>

        <!-- Row 2 (mobile) / inline (md+): horizontal nav -->
        <nav
          class="flex min-h-[40px] w-full min-w-0 flex-nowrap items-center gap-1 overflow-x-auto border-t border-white/20 pt-2 [-ms-overflow-style:none] [scrollbar-width:none] md:ml-6 md:flex-1 md:border-t-0 md:pt-0 [&::-webkit-scrollbar]:hidden"
          aria-label="Main navigation"
        >
          <a
            mat-button
            routerLink="/dashboard"
            routerLinkActive="nav-link-active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
            class="nav-link shrink-0 !text-white"
          >
            <mat-icon class="!mr-1 !text-[20px] !text-white">dashboard</mat-icon>
            Dashboard
          </a>
          <a
            mat-button
            routerLink="/calendar"
            routerLinkActive="nav-link-active"
            ariaCurrentWhenActive="page"
            class="nav-link shrink-0 !text-white"
          >
            <mat-icon class="!mr-1 !text-[20px] !text-white">calendar_month</mat-icon>
            Calendar
          </a>
          <a
            mat-button
            routerLink="/tasks"
            routerLinkActive="nav-link-active"
            ariaCurrentWhenActive="page"
            class="nav-link shrink-0 !text-white"
          >
            <mat-icon class="!mr-1 !text-[20px] !text-white">view_kanban</mat-icon>
            Tasks
          </a>
        </nav>
      </mat-toolbar>

      <main
        class="app-shell__main flex min-h-0 flex-1 flex-col overflow-hidden overflow-x-hidden"
        tabindex="-1"
      >
        <div
          class="mx-auto flex min-h-0 w-full max-w-[min(100%,96rem)] flex-1 flex-col overflow-y-auto scroll-smooth px-4 py-4 transition-opacity duration-300 md:px-6 md:py-6 lg:px-8 lg:py-8"
        >
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: `
    :host ::ng-deep .app-shell__toolbar.mat-mdc-toolbar {
      --mat-toolbar-container-background: var(--ds-primary);
      --mat-toolbar-container-text-color: #ffffff;
      background-color: var(--ds-primary) !important;
      color: #ffffff !important;
    }
    :host ::ng-deep .app-shell__toolbar .mat-mdc-button .mdc-button__label,
    :host ::ng-deep .app-shell__toolbar .mat-mdc-button,
    :host ::ng-deep .app-shell__toolbar .mat-mdc-icon-button {
      color: #ffffff !important;
    }
    :host ::ng-deep .app-shell__toolbar mat-icon {
      color: #ffffff !important;
    }
    :host ::ng-deep .nav-link.nav-link-active {
      background: rgba(255, 255, 255, 0.22) !important;
      font-weight: 700;
    }
    :host ::ng-deep .nav-link:not(.nav-link-active):hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }
    :host ::ng-deep .nav-icon-btn.mat-mdc-icon-button:hover {
      background: rgba(255, 255, 255, 0.12) !important;
    }
  `,
})
export class ShellComponent {
  readonly theme = inject(ThemeService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);

  logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login'], { replaceUrl: true }),
      error: () => this.router.navigate(['/login'], { replaceUrl: true }),
    });
  }

  openHolidayList(): void {
    this.dialog.open(HolidayListDialogComponent, {
      width: 'min(1024px, 96vw)',
      maxWidth: '96vw',
      maxHeight: '92vh',
      panelClass: 'holiday-list-dialog-panel',
      autoFocus: 'dialog',
    });
  }
}
