import { Component, computed, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { DashboardSummary } from '../../core/models/dashboard.model';
import { WorkEntry } from '../../core/models/work-entry.model';

export type DashboardKpiKind = 'leaves-taken' | 'remaining' | 'wfh' | 'office' | 'weekend';

export interface DashboardKpiDetailDialogData {
  kind: DashboardKpiKind;
  summary: DashboardSummary;
  entries: WorkEntry[];
  year: number;
}

function entriesForYear(entries: WorkEntry[], year: number): WorkEntry[] {
  const prefix = `${year}-`;
  return entries.filter((e) => e.date.startsWith(prefix));
}

function sortByDateAsc(a: WorkEntry, b: WorkEntry): number {
  return a.date.localeCompare(b.date);
}

function formatLocalYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Every Saturday/Sunday date in [rangeStart, rangeEndInclusive] within `year`. */
function listWeekendDatesInclusive(year: number, rangeStart: Date, rangeEndInclusive: Date): string[] {
  const out: string[] = [];
  const c = new Date(rangeStart.getFullYear(), rangeStart.getMonth(), rangeStart.getDate());
  const end = new Date(
    rangeEndInclusive.getFullYear(),
    rangeEndInclusive.getMonth(),
    rangeEndInclusive.getDate(),
  );
  while (c <= end) {
    if (c.getFullYear() !== year) {
      break;
    }
    const dow = c.getDay();
    if (dow === 0 || dow === 6) {
      out.push(formatLocalYmd(c));
    }
    c.setDate(c.getDate() + 1);
  }
  return out;
}


@Component({
  selector: 'app-dashboard-kpi-detail-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2
      mat-dialog-title
      class="!m-0 !flex !items-center !justify-between !gap-3 !px-5 !pb-2 !pt-5 !text-lg !font-semibold !text-slate-900 dark:!text-slate-50 sm:!px-6 sm:!pt-6"
    >
      <span class="min-w-0">{{ title() }}</span>
      <button
        mat-icon-button
        type="button"
        mat-dialog-close
        aria-label="Close"
        class="!shrink-0 !-mr-2 text-slate-500 hover:text-slate-800 dark:text-slate-400"
      >
        <mat-icon>close</mat-icon>
      </button>
    </h2>

    <mat-dialog-content class="!mx-0 !max-h-[min(70vh,28rem)] !px-5 !pb-4 !pt-1 sm:!px-6">
      @if (data.kind !== 'office' && data.kind !== 'weekend') {
        <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Calendar year <span class="font-semibold tabular-nums text-slate-700 dark:text-slate-200">{{ data.year }}</span>
          — same scope as the dashboard totals.
        </p>
      }

      @switch (data.kind) {
        @case ('leaves-taken') {
          @if (leaveRows().length === 0) {
            <p class="text-sm text-slate-600 dark:text-slate-300">No leave days recorded this year.</p>
          } @else {
            <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table class="w-full text-sm border-collapse">
                <thead>
                  <tr class="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
                    <th class="py-2.5 px-3 font-medium">Date</th>
                    <th class="py-2.5 px-3 font-medium">Category</th>
                    <th class="py-2.5 px-3 font-medium">Description</th>
                    <th class="py-2.5 px-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of leaveRows(); track row.id) {
                    <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                      <td class="py-2.5 px-3 font-mono text-xs whitespace-nowrap">{{ row.date }}</td>
                      <td class="py-2.5 px-3">{{ categoryLabel(row) }}</td>
                      <td class="py-2.5 px-3 text-slate-600 dark:text-slate-300">{{ row.leaveType?.trim() || '—' }}</td>
                      <td class="py-2.5 px-3 text-slate-600 dark:text-slate-300 max-w-[12rem]">{{ row.notes?.trim() || '—' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
        @case ('remaining') {
          <div class="space-y-4">
            <p class="text-sm text-slate-700 dark:text-slate-200">
              Total entitlement this year:
              <span class="font-semibold tabular-nums">{{ data.summary.leaveQuotaTotal }}</span>
              days · Taken:
              <span class="font-semibold tabular-nums">{{ data.summary.totalLeaves }}</span>
              · Remaining (overall):
              <span class="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">{{
                data.summary.remainingLeaves
              }}</span>
            </p>
            @if (!breakdownRows().length) {
              <p class="text-sm text-slate-600 dark:text-slate-300">No per-category breakdown available.</p>
            } @else {
              <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                <table class="w-full text-sm border-collapse">
                  <thead>
                    <tr
                      class="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80"
                    >
                      <th class="py-2.5 px-3 font-medium">Leave type</th>
                      <th class="py-2.5 px-3 font-medium text-right">Quota</th>
                      <th class="py-2.5 px-3 font-medium text-right">Used</th>
                      <th class="py-2.5 px-3 font-medium text-right">Available</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (r of breakdownRows(); track r.code) {
                      <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                        <td class="py-2.5 px-3">
                          {{ r.label }}
                          <span class="text-slate-500 font-normal">({{ r.shortLabel }})</span>
                        </td>
                        <td class="py-2.5 px-3 text-right tabular-nums">{{ r.quota }}</td>
                        <td class="py-2.5 px-3 text-right tabular-nums">{{ r.consumed }}</td>
                        <td class="py-2.5 px-3 text-right tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
                          {{ r.available }}
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }
        @case ('wfh') {
          @if (wfhRows().length === 0) {
            <p class="text-sm text-slate-600 dark:text-slate-300">No work-from-home days recorded this year.</p>
          } @else {
            <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
              <table class="w-full text-sm border-collapse">
                <thead>
                  <tr class="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
                    <th class="py-2.5 px-3 font-medium">Date</th>
                    <th class="py-2.5 px-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of wfhRows(); track row.id) {
                    <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                      <td class="py-2.5 px-3 font-mono text-xs whitespace-nowrap">{{ row.date }}</td>
                      <td class="py-2.5 px-3 text-slate-600 dark:text-slate-300">{{ row.notes?.trim() || '—' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        }
        @case ('office') {
          <div class="space-y-3">
            <p class="text-sm text-slate-700 dark:text-slate-200">
              <span class="font-semibold tabular-nums">{{ data.summary.officeDays }}</span>
              office days (year-to-date): weekdays from 1 January through <strong>today</strong>, excluding weekends and
              company holidays. A weekday with <strong>no</strong> calendar entry still counts as office (same as the
              default green day). WFH, leave, or holiday entries remove that day from this total.
            </p>
            @if (officeRows().length === 0) {
              <p class="text-sm text-slate-600 dark:text-slate-300">
                There are no explicit &quot;Office&quot; rows saved yet — the number above still includes those default
                weekdays.
              </p>
            } @else {
              <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Explicit Office entries saved</p>
              <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                <table class="w-full text-sm border-collapse">
                  <thead>
                    <tr
                      class="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80"
                    >
                      <th class="py-2.5 px-3 font-medium">Date</th>
                      <th class="py-2.5 px-3 font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of officeRows(); track row.id) {
                      <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                        <td class="py-2.5 px-3 font-mono text-xs whitespace-nowrap">{{ row.date }}</td>
                        <td class="py-2.5 px-3 text-slate-600 dark:text-slate-300">{{ row.notes?.trim() || '—' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }
        @case ('weekend') {
          <div class="space-y-5">
            <p class="text-sm text-slate-700 dark:text-slate-200">
              <span class="font-semibold tabular-nums">{{ data.summary.weekendDaysYearToDate ?? 0 }}</span>
              Saturday/Sunday days from 1 January through <strong>today</strong>.
              <span class="font-semibold tabular-nums text-violet-700 dark:text-violet-300">
                {{ data.summary.weekendDaysRemainingInYear ?? 0 }}</span
              >
              Sat/Sun still to come from tomorrow through 31 December — increases as the calendar advances.
            </p>

            <div>
              <p class="text-xs font-medium uppercase tracking-wide text-slate-500 mb-2">Weekend dates so far (YTD)</p>
              @if (weekendYtdDateList().length === 0) {
                <p class="text-sm text-slate-600 dark:text-slate-300">None in range.</p>
              } @else {
                <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 max-h-48 overflow-y-auto">
                  <table class="w-full text-sm border-collapse">
                    <thead class="sticky top-0">
                      <tr
                        class="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/95"
                      >
                        <th class="py-2 px-3 font-medium">Date</th>
                        <th class="py-2 px-3 font-medium">Day</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (iso of weekendYtdDateList(); track iso) {
                        <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                          <td class="py-2 px-3 font-mono text-xs whitespace-nowrap">{{ iso }}</td>
                          <td class="py-2 px-3 text-slate-600 dark:text-slate-300">{{ weekdayLabel(iso) }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>

            <div>
              <p class="text-xs font-medium uppercase tracking-wide text-slate-500 mb-2">
                Upcoming weekend days (rest of year)
              </p>
              @if (weekendUpcomingDateList().length === 0) {
                <p class="text-sm text-slate-600 dark:text-slate-300">No remaining Saturdays/Sundays this calendar year.</p>
              } @else {
                <div class="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 max-h-48 overflow-y-auto">
                  <table class="w-full text-sm border-collapse">
                    <thead class="sticky top-0">
                      <tr
                        class="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/95"
                      >
                        <th class="py-2 px-3 font-medium">Date</th>
                        <th class="py-2 px-3 font-medium">Day</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (iso of weekendUpcomingDateList(); track iso) {
                        <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                          <td class="py-2 px-3 font-mono text-xs whitespace-nowrap">{{ iso }}</td>
                          <td class="py-2 px-3 text-slate-600 dark:text-slate-300">{{ weekdayLabel(iso) }}</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>
          </div>
        }
      }
    </mat-dialog-content>

    <mat-dialog-actions align="end" class="!px-5 !pb-4 sm:!px-6">
      <button mat-stroked-button type="button" mat-dialog-close class="!rounded-lg">Close</button>
    </mat-dialog-actions>
  `,
})
export class DashboardKpiDetailDialogComponent {
  readonly data = inject<DashboardKpiDetailDialogData>(MAT_DIALOG_DATA);

  private readonly codeToLabel = computed(() => {
    const map = new Map<string, string>();
    for (const b of this.data.summary.leaveBreakdown ?? []) {
      map.set(b.code, b.label);
    }
    return map;
  });

  readonly title = computed(() => {
    switch (this.data.kind) {
      case 'leaves-taken':
        return 'Leave days — detail';
      case 'remaining':
        return 'Remaining leave — by category';
      case 'wfh':
        return 'Work from home — dates';
      case 'office':
        return 'Office days — year to date';
      case 'weekend':
        return 'Weekend days — Sat & Sun';
      default:
        return 'Detail';
    }
  });

  readonly leaveRows = computed(() =>
    entriesForYear(this.data.entries, this.data.year)
      .filter((e) => e.type === 'LEAVE')
      .sort(sortByDateAsc),
  );

  readonly breakdownRows = computed(() => this.data.summary.leaveBreakdown ?? []);

  readonly wfhRows = computed(() =>
    entriesForYear(this.data.entries, this.data.year)
      .filter((e) => e.type === 'WFH')
      .sort(sortByDateAsc),
  );

  readonly officeRows = computed(() =>
    entriesForYear(this.data.entries, this.data.year)
      .filter((e) => e.type === 'OFFICE')
      .sort(sortByDateAsc),
  );

  /** Matches KPI: 1 Jan — today (local), weekends only. */
  readonly weekendYtdDateList = computed(() => {
    const y = this.data.year;
    const jan1 = new Date(y, 0, 1);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dec31 = new Date(y, 11, 31);
    let end = today;
    if (end > dec31) {
      end = dec31;
    }
    if (end < jan1) {
      return [];
    }
    return listWeekendDatesInclusive(y, jan1, end);
  });

  /** Sat/Sun from tomorrow through 31 Dec (same year). */
  readonly weekendUpcomingDateList = computed(() => {
    const y = this.data.year;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dec31 = new Date(y, 11, 31);
    if (tomorrow.getFullYear() !== y || tomorrow > dec31) {
      return [];
    }
    return listWeekendDatesInclusive(y, tomorrow, dec31);
  });

  categoryLabel(row: WorkEntry): string {
    const code = row.leaveCategory?.trim();
    if (!code) {
      return '—';
    }
    return this.codeToLabel().get(code) ?? code;
  }

  weekdayLabel(iso: string): string {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, { weekday: 'long' });
  }
}
