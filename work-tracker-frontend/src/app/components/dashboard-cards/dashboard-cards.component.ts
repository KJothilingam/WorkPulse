import { Component, computed, inject, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DashboardSummary } from '../../core/models/dashboard.model';
import { WorkEntry } from '../../core/models/work-entry.model';
import {
  DashboardKpiDetailDialogComponent,
  DashboardKpiKind,
} from '../dashboard-kpi-detail-dialog/dashboard-kpi-detail-dialog.component';

/** Matches FullCalendar event colors in calendar-view */
const COL = {
  office: { text: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-950/50' },
  leave: { text: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-950/50' },
  wfh: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/50' },
  balance: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/50' },
  weekend: { text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-950/50' },
} as const;

@Component({
  selector: 'app-dashboard-cards',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatProgressBarModule],
  template: `
    @if (summary(); as s) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-5">
        <!-- Leaves taken -->
        <mat-card
          role="button"
          tabindex="0"
          aria-label="Leaves taken — open detail list"
          (click)="openDetail('leaves-taken')"
          (keydown.enter)="openDetail('leaves-taken')"
          (keydown.space)="$event.preventDefault(); openDetail('leaves-taken')"
          class="kpi-card !rounded-xl border shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900/90 dark:backdrop-blur-sm border-red-200/80 dark:border-red-900/50 cursor-pointer"
        >
          <mat-card-content class="!p-6 md:!p-7">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Leaves taken
                </p>
                <p
                  class="text-4xl md:text-5xl font-bold tabular-nums tracking-tight mt-2 leading-none"
                  [class]="col.leave.text"
                >
                  {{ s.totalLeaves }}
                </p>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-3">
                  <span class="font-medium text-slate-700 dark:text-slate-200">{{ s.remainingLeaves }}</span>
                  days remaining this year
                </p>
                @if (annual(); as cap) {
                  @if (cap > 0) {
                    <mat-progress-bar mode="determinate" [value]="leaveUsedPercent()" class="!h-1.5 !rounded-full mt-4" />
                  }
                }
              </div>
              <div
                class="rounded-xl p-3.5 shrink-0 border border-red-200/80 dark:border-red-900/50 transition-transform duration-300 hover:scale-105"
                [class]="col.leave.bg"
              >
                <mat-icon [class]="col.leave.text">event_busy</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Remaining -->
        <mat-card
          role="button"
          tabindex="0"
          aria-label="Remaining leave — open breakdown by category"
          (click)="openDetail('remaining')"
          (keydown.enter)="openDetail('remaining')"
          (keydown.space)="$event.preventDefault(); openDetail('remaining')"
          class="kpi-card !rounded-xl border shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900/90 dark:backdrop-blur-sm border-emerald-200/80 dark:border-emerald-900/50 cursor-pointer"
        >
          <mat-card-content class="!p-6 md:!p-7">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Remaining</p>
                <p
                  class="text-4xl md:text-5xl font-bold tabular-nums tracking-tight mt-2 leading-none"
                  [class]="col.balance.text"
                >
                  {{ s.remainingLeaves }}
                </p>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-3">
                  of <span class="font-semibold text-slate-700 dark:text-slate-200">{{ annual() }}</span> days
                  entitlement (calendar year)
                </p>
              </div>
              <div
                class="rounded-xl p-3.5 shrink-0 border border-emerald-200/80 dark:border-emerald-900/50 transition-transform duration-300 hover:scale-105"
                [class]="col.balance.bg"
              >
                <mat-icon [class]="col.balance.text">account_balance</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- WFH -->
        <mat-card
          role="button"
          tabindex="0"
          aria-label="WFH days — open date list"
          (click)="openDetail('wfh')"
          (keydown.enter)="openDetail('wfh')"
          (keydown.space)="$event.preventDefault(); openDetail('wfh')"
          class="kpi-card !rounded-xl border shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900/90 dark:backdrop-blur-sm border-blue-200/80 dark:border-blue-900/50 cursor-pointer"
        >
          <mat-card-content class="!p-6 md:!p-7">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">WFH days</p>
                <p
                  class="text-4xl md:text-5xl font-bold tabular-nums tracking-tight mt-2 leading-none"
                  [class]="col.wfh.text"
                >
                  {{ s.wfhDays }}
                </p>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-3">Same palette as calendar (blue)</p>
              </div>
              <div
                class="rounded-xl p-3.5 shrink-0 border border-blue-200/80 dark:border-blue-900/50 transition-transform duration-300 hover:scale-105"
                [class]="col.wfh.bg"
              >
                <mat-icon [class]="col.wfh.text">home</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Office -->
        <mat-card
          role="button"
          tabindex="0"
          aria-label="Office days — open date list"
          (click)="openDetail('office')"
          (keydown.enter)="openDetail('office')"
          (keydown.space)="$event.preventDefault(); openDetail('office')"
          class="kpi-card !rounded-xl border shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900/90 dark:backdrop-blur-sm border-green-200/80 dark:border-green-800/60 cursor-pointer"
        >
          <mat-card-content class="!p-6 md:!p-7">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Office days</p>
                <p
                  class="text-4xl md:text-5xl font-bold tabular-nums tracking-tight mt-2 leading-none"
                  [class]="col.office.text"
                >
                  {{ s.officeDays }}
                </p>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-3">
                  Weekdays 1 Jan through today; weekends and company holidays excluded; includes calendar default office.
                </p>
              </div>
              <div
                class="rounded-xl p-3.5 shrink-0 border border-green-200/80 dark:border-green-800/60 transition-transform duration-300 hover:scale-105"
                [class]="col.office.bg"
              >
                <mat-icon [class]="col.office.text">apartment</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Weekend days -->
        <mat-card
          role="button"
          tabindex="0"
          aria-label="Weekend days — open Sat/Sun calendar detail"
          (click)="openDetail('weekend')"
          (keydown.enter)="openDetail('weekend')"
          (keydown.space)="$event.preventDefault(); openDetail('weekend')"
          class="kpi-card !rounded-xl border shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 bg-white dark:bg-slate-900/90 dark:backdrop-blur-sm border-violet-200/80 dark:border-violet-900/50 cursor-pointer"
        >
          <mat-card-content class="!p-6 md:!p-7">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Weekend days
                </p>
                <p
                  class="text-4xl md:text-5xl font-bold tabular-nums tracking-tight mt-2 leading-none"
                  [class]="col.weekend.text"
                >
                  {{ s.weekendDaysYearToDate ?? 0 }}
                </p>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-3">
                  <span class="font-medium text-slate-700 dark:text-slate-200 tabular-nums">{{
                    s.weekendDaysRemainingInYear ?? 0
                  }}</span>
                  Sat/Sun left until 31 Dec (updates daily)
                </p>
              </div>
              <div
                class="rounded-xl p-3.5 shrink-0 border border-violet-200/80 dark:border-violet-900/50 transition-transform duration-300 hover:scale-105"
                [class]="col.weekend.bg"
              >
                <mat-icon [class]="col.weekend.text">calendar_view_week</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    }
  `,
  styles: `
    :host ::ng-deep .kpi-card .mat-mdc-progress-bar {
      --mdc-linear-progress-active-indicator-color: #dc2626;
      --mdc-linear-progress-track-color: rgb(254 226 226);
    }
    :host-context(.dark) ::ng-deep .kpi-card .mat-mdc-progress-bar {
      --mdc-linear-progress-active-indicator-color: #f87171;
      --mdc-linear-progress-track-color: rgb(127 29 29 / 0.35);
    }
  `,
})
export class DashboardCardsComponent {
  /** Template-accessible palette (matches calendar). */
  readonly col = COL;

  private readonly dialog = inject(MatDialog);

  readonly summary = input<DashboardSummary | null>(null);
  readonly entries = input<WorkEntry[]>([]);
  /** Calendar year for filtering detail lists (matches API dashboard scope). */
  readonly year = input<number>(new Date().getFullYear());

  openDetail(kind: DashboardKpiKind): void {
    const s = this.summary();
    if (!s) {
      return;
    }
    this.dialog.open(DashboardKpiDetailDialogComponent, {
      width: 'min(640px, 100vw - 32px)',
      maxHeight: '90vh',
      panelClass: 'dashboard-kpi-detail-dialog-panel',
      autoFocus: false,
      data: {
        kind,
        summary: s,
        entries: this.entries(),
        year: this.year(),
      },
    });
  }

  /** Annual entitlement inferred from API (leave taken + remaining). */
  readonly annual = computed(() => {
    const s = this.summary();
    if (!s) {
      return 0;
    }
    return Math.max(0, s.totalLeaves + s.remainingLeaves);
  });

  readonly leaveUsedPercent = computed(() => {
    const cap = this.annual();
    const s = this.summary();
    if (!cap || !s) {
      return 0;
    }
    return Math.min(100, Math.round((100 * s.totalLeaves) / cap));
  });
}
