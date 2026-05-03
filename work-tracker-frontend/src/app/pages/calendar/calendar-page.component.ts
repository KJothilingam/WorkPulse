import { Component, inject, signal } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CalendarViewComponent } from '../../components/calendar-view/calendar-view.component';
import { BulkEntryDialogData, BulkEntryModalComponent } from '../../components/bulk-entry-modal/bulk-entry-modal.component';
import { EntryDialogData, EntryModalComponent } from '../../components/entry-modal/entry-modal.component';
import { WorkEntry } from '../../core/models/work-entry.model';
import { Holiday } from '../../core/models/holiday.model';
import { WorkEntryApiService } from '../../core/services/work-entry-api.service';
import { HolidayApiService } from '../../core/services/holiday-api.service';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

function todayIsoLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  host: {
    class: 'flex min-h-0 w-full min-w-0 flex-1 flex-col',
  },
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatTooltipModule,
    CalendarViewComponent,
  ],
  template: `
    <div
      class="calendar-page relative flex min-h-0 min-w-0 flex-1 flex-col gap-1 overflow-hidden pb-2 sm:gap-1.5"
    >
      <div
        class="flex shrink-0 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2"
      >
        <div class="min-w-0 leading-tight">
          <h1 class="text-base font-semibold tracking-tight text-slate-900 dark:text-white sm:text-lg">
            Calendar
          </h1>
          <p
            class="text-slate-500 dark:text-slate-400 mt-0 text-[11px] leading-snug line-clamp-1 sm:text-xs"
          >
            Weekdays Mon–Fri show Office when nothing else is set. Click to add or change (WFH, leave, holiday). Drag across days to apply in bulk.
          </p>
        </div>
        <button
          mat-stroked-button
          color="primary"
          type="button"
          (click)="load()"
          [disabled]="loading()"
          class="!rounded-lg !py-1 !px-2.5 !text-xs sm:!text-[13px] shrink-0 [&_.mat-mdc-button-touch-target]:hidden"
        >
          <mat-icon class="!mr-0.5 !inline-block !h-[16px] !w-[16px] !text-[16px] align-middle">refresh</mat-icon>
          Refresh
        </button>
      </div>

      @if (loading()) {
        <div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 py-8 text-slate-500">
          <mat-spinner diameter="44" />
          <span>Loading entries…</span>
        </div>
      } @else if (error()) {
        <div
          class="shrink-0 rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-6 text-red-800 dark:text-red-200"
        >
          {{ error() }}
        </div>
      } @else {
        <app-calendar-view
          class="flex min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden"
          [entries]="entries()"
          [holidays]="holidays()"
          (dateSelected)="openModal($event, null)"
          (entrySelected)="openModal($event.date, $event)"
          (rangeSelected)="openBulkModal($event)"
        />
      }

      <!-- Floating add (SPA — opens modal immediately) -->
      <button
        mat-fab
        color="primary"
        type="button"
        matTooltip="Add entry"
        matTooltipPosition="left"
        class="!fixed bottom-6 right-6 z-[100] shadow-lg hover:shadow-xl transition-shadow duration-300"
        aria-label="Add entry"
        (click)="openModal(today(), null)"
      >
        <mat-icon>add</mat-icon>
      </button>
    </div>
  `,
})
export class CalendarPageComponent {
  private readonly api = inject(WorkEntryApiService);
  private readonly holidaysApi = inject(HolidayApiService);
  private readonly dialog = inject(MatDialog);

  readonly entries = signal<WorkEntry[]>([]);
  readonly holidays = signal<Holiday[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  today(): string {
    return todayIsoLocal();
  }

  load(silent = false): void {
    if (!silent) {
      this.loading.set(true);
    }
    this.error.set(null);
    const y = new Date().getFullYear();
    forkJoin({
      entries: this.api.list(),
      holidays: forkJoin({
        prev: this.holidaysApi.list(y - 1),
        curr: this.holidaysApi.list(y),
        next: this.holidaysApi.list(y + 1),
      }),
    })
      .pipe(
        finalize(() => {
          if (!silent) {
            this.loading.set(false);
          }
        }),
      )
      .subscribe({
        next: ({ entries, holidays }) => {
          this.entries.set(entries);
          this.holidays.set(mergeHolidaysById([...holidays.prev, ...holidays.curr, ...holidays.next]));
        },
        error: () => this.error.set('Unable to load calendar data. Is the API running?'),
      });
  }

  openModal(date: string, entry: WorkEntry | null): void {
    const data: EntryDialogData = { date, entry };
    this.dialog
      .open(EntryModalComponent, {
        width: 'min(520px, 100vw - 32px)',
        panelClass: 'entry-dialog-panel',
        data,
        autoFocus: false,
        enterAnimationDuration: '0ms',
        exitAnimationDuration: '180ms',
      })
      .afterClosed()
      .subscribe((changed) => {
        if (changed) {
          this.load(true);
        }
      });
  }

  openBulkModal(dates: string[]): void {
    const uniq = [...new Set(dates)].sort();
    if (uniq.length === 0) {
      return;
    }
    const data: BulkEntryDialogData = { dates: uniq, entries: this.entries() };
    this.dialog
      .open(BulkEntryModalComponent, {
        width: 'min(520px, 100vw - 32px)',
        panelClass: 'entry-dialog-panel',
        data,
        autoFocus: false,
        enterAnimationDuration: '0ms',
        exitAnimationDuration: '180ms',
      })
      .afterClosed()
      .subscribe((changed) => {
        if (changed) {
          this.load(true);
        }
      });
  }
}

function mergeHolidaysById(rows: Holiday[]): Holiday[] {
  const byId = new Map<number, Holiday>();
  for (const h of rows) {
    byId.set(h.id, h);
  }
  return [...byId.values()].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
}
