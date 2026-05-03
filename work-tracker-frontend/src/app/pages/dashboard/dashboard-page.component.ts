import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { DashboardCardsComponent } from '../../components/dashboard-cards/dashboard-cards.component';
import { DashboardDistributionPanelComponent } from '../../components/dashboard-distribution-panel/dashboard-distribution-panel.component';
import { DashboardRecentActivityComponent } from '../../components/dashboard-recent-activity/dashboard-recent-activity.component';
import { PieChartComponent } from '../../components/pie-chart/pie-chart.component';
import { BarChartComponent } from '../../components/bar-chart/bar-chart.component';
import { DashboardLeaveBreakdownComponent } from '../../components/dashboard-leave-breakdown/dashboard-leave-breakdown.component';
import { WorkingHoursChartComponent } from '../../components/working-hours-chart/working-hours-chart.component';
import { DashboardSummary } from '../../core/models/dashboard.model';
import { WorkEntry } from '../../core/models/work-entry.model';
import { DashboardApiService } from '../../core/services/dashboard-api.service';
import { WorkEntryApiService } from '../../core/services/work-entry-api.service';

/** e.g. "03 March 2026" */
function formatLongDate(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('en-GB', { month: 'long' });
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

function formatHms(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    MatProgressSpinnerModule,
    MatButtonModule,
    MatIconModule,
    DashboardCardsComponent,
    DashboardDistributionPanelComponent,
    PieChartComponent,
    BarChartComponent,
    DashboardRecentActivityComponent,
    DashboardLeaveBreakdownComponent,
    WorkingHoursChartComponent,
  ],
  template: `
    <div class="space-y-8 md:space-y-10">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
          <p class="text-slate-500 dark:text-slate-400 mt-1">Your control center — year-to-date from work entries.</p>
        </div>
        <div
          class="flex w-full max-w-lg flex-col gap-3 sm:w-auto sm:max-w-none sm:items-end shrink-0"
          aria-live="polite"
          aria-atomic="true"
        >
          <!-- Date | Time — parallel blocks -->
          <div class="grid grid-cols-2 gap-2.5 sm:gap-3 sm:min-w-[22rem]">
            <div
              class="dashboard-clock-card group relative min-w-0 overflow-hidden rounded-2xl border border-white/40 bg-gradient-to-br from-white/95 via-violet-50/95 to-violet-100/70 px-3 py-3 text-center shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-[1.02] dark:border-violet-500/30 dark:from-slate-900/95 dark:via-violet-950/85 dark:to-slate-900/92"
            >
              <div
                class="dashboard-clock-sheen pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-transparent via-white/35 to-transparent dark:via-white/10"
              ></div>
              <div
                class="pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full bg-violet-400/30 blur-xl dark:bg-violet-500/25"
              ></div>
              <div class="relative flex flex-col items-center gap-1">
                <span class="text-[10px] font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-300">
                  Date
                </span>
                <span
                  class="text-xs font-semibold leading-snug text-slate-700 dark:text-slate-100 sm:text-sm px-0.5"
                >
                  {{ clockDate() }}
                </span>
              </div>
            </div>
            <div
              class="dashboard-clock-card group relative min-w-0 overflow-hidden rounded-2xl border border-white/40 bg-gradient-to-br from-white/95 via-cyan-50/90 to-fuchsia-50/75 px-3 py-3 text-center shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-[1.02] dark:border-cyan-500/20 dark:from-slate-900/95 dark:via-slate-900/90 dark:to-cyan-950/40"
            >
              <div
                class="dashboard-clock-sheen pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-transparent via-white/35 to-transparent dark:via-white/10"
              ></div>
              <div
                class="pointer-events-none absolute -bottom-4 -right-4 h-14 w-14 rounded-full bg-cyan-400/25 blur-xl dark:bg-cyan-500/15"
              ></div>
              <div class="relative flex flex-col items-center justify-center gap-1">
                <span class="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">
                  Time
                </span>
                <span
                  class="font-mono text-lg font-bold tabular-nums tracking-tight text-transparent sm:text-xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 bg-clip-text dark:from-violet-300 dark:via-fuchsia-300 dark:to-cyan-300"
                >
                  {{ clockTime() }}
                </span>
              </div>
            </div>
          </div>
          <button
            mat-stroked-button
            color="primary"
            type="button"
            (click)="load()"
            [disabled]="loading()"
            class="!rounded-xl transition-transform hover:scale-[1.02] w-full sm:w-auto sm:self-end"
          >
            <mat-icon class="align-middle mr-1">refresh</mat-icon>
            Refresh
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="flex flex-col items-center justify-center py-24 gap-4 text-slate-500">
          <mat-spinner diameter="48" />
          <span>Loading dashboard…</span>
        </div>
      } @else if (error()) {
        <div
          class="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-6 text-red-800 dark:text-red-200"
        >
          {{ error() }}
        </div>
      } @else {
        <!-- Top: summary KPIs -->
        <section aria-label="Summary">
          <app-dashboard-cards [summary]="summary()" [entries]="entries()" [year]="statsYear()" />
        </section>

        <section aria-label="Leave balance and hours" class="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
          <app-dashboard-leave-breakdown
            [breakdown]="summary()?.leaveBreakdown ?? null"
            [quotaTotal]="summary()?.leaveQuotaTotal ?? 0"
            [ytdLeaveDays]="summary()?.totalLeaves"
            [remainingLeaveDays]="summary()?.remainingLeaves"
          />
          <app-working-hours-chart [series]="summary()?.workingHoursLast7Days ?? null" />
        </section>

        <!-- Monthly leave — full width, below available leave + hours -->
        <section aria-label="Monthly leave" class="w-full">
          <app-bar-chart [monthly]="summary()?.monthlyBreakdown ?? null" />
        </section>

        <!-- Office / WFH / Leave distribution -->
        <section aria-label="Distribution chart" class="flex flex-col lg:flex-row gap-6 lg:items-stretch lg:gap-8">
          <div class="flex-1 min-w-0">
            <app-dashboard-distribution-panel [distribution]="summary()?.distribution ?? null" />
          </div>
          <div class="w-full shrink-0 lg:max-w-[min(100%,28rem)] lg:w-[38%] lg:ml-auto flex justify-center lg:justify-end">
            <app-pie-chart [distribution]="summary()?.distribution ?? null" class="w-full max-w-md" />
          </div>
        </section>

        <!-- Optional: recent activity -->
        <section aria-label="Recent activity">
          <app-dashboard-recent-activity [entries]="recentEntries()" />
        </section>
      }
    </div>
  `,
  styles: `
    @keyframes dashboard-clock-glow {
      0%,
      100% {
        box-shadow:
          0 0 0 1px rgb(139 92 246 / 0.25),
          0 8px 32px -4px rgb(139 92 246 / 0.35),
          0 0 40px -8px rgb(6 182 212 / 0.2);
      }
      50% {
        box-shadow:
          0 0 0 1px rgb(6 182 212 / 0.35),
          0 10px 36px -2px rgb(192 38 211 / 0.3),
          0 0 48px -4px rgb(139 92 246 / 0.35);
      }
    }
    @keyframes dashboard-clock-sheen {
      0% {
        transform: translateX(-100%) skewX(-12deg);
        opacity: 0;
      }
      15% {
        opacity: 0.15;
      }
      50% {
        transform: translateX(200%) skewX(-12deg);
        opacity: 0.12;
      }
      100% {
        transform: translateX(200%) skewX(-12deg);
        opacity: 0;
      }
    }
    .dashboard-clock-card {
      animation: dashboard-clock-glow 4s ease-in-out infinite;
    }
    .dashboard-clock-sheen {
      animation: dashboard-clock-sheen 6s ease-in-out infinite;
    }
  `,
})
export class DashboardPageComponent {
  private readonly api = inject(DashboardApiService);
  private readonly entriesApi = inject(WorkEntryApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Local wall clock for header (updates every second). */
  private readonly clockNow = signal(new Date());
  readonly clockDate = computed(() => formatLongDate(this.clockNow()));
  readonly clockTime = computed(() => formatHms(this.clockNow()));

  readonly summary = signal<DashboardSummary | null>(null);
  /** All work entries — used for KPI drill-down modals and recent activity. */
  readonly entries = signal<WorkEntry[]>([]);
  readonly recentEntries = computed(() =>
    [...this.entries()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
  );
  /** Matches backend dashboard year scope (current calendar year). */
  readonly statsYear = signal(new Date().getFullYear());
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    // Load immediately on each navigation to this route (new component instance).
    // Do not rely only on Router.events — NavigationEnd may fire before this lazy component
    // subscribes, which caused a long stall or missed fetch on first open.
    this.load();

    const tick = () => this.clockNow.set(new Date());
    const intervalId = setInterval(tick, 1000);
    this.destroyRef.onDestroy(() => clearInterval(intervalId));
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      summary: this.api.summary(),
      entries: this.entriesApi.list(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ summary, entries }) => {
          this.summary.set(summary);
          this.entries.set(entries);
          this.statsYear.set(new Date().getFullYear());
        },
        error: (err: unknown) => this.handleLoadError(err),
      });
  }

  private handleLoadError(err: unknown): void {
    if (!(err instanceof HttpErrorResponse)) {
      this.error.set('Unable to load dashboard.');
      return;
    }
    if (err.status === 401) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/dashboard' } });
      return;
    }
    if (err.status === 0) {
      this.error.set(
        'Cannot reach the API. Start the Spring Boot app on port 8080 and run the frontend with ng serve so /api is proxied to the backend (see proxy.conf.json). Serving only dist/ without a proxy will fail.',
      );
      return;
    }
    if (err.status >= 500) {
      this.error.set(
        `Server error (${err.status}). Check backend logs — the API responded but failed processing the request.`,
      );
      return;
    }
    this.error.set(`Unable to load dashboard (HTTP ${err.status}).`);
  }
}
