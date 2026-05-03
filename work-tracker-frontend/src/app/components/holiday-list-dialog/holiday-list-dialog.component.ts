import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs/operators';
import { Holiday } from '../../core/models/holiday.model';
import { HolidayApiService } from '../../core/services/holiday-api.service';

@Component({
  selector: 'app-holiday-list-dialog',
  standalone: true,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2
      mat-dialog-title
      class="holiday-dialog-title !m-0 !flex !items-center !justify-between !gap-4 border-b border-slate-200 px-8 pb-5 pt-8 text-2xl font-bold leading-tight text-slate-900 dark:border-slate-700 dark:text-slate-50"
    >
      <span>Holiday list</span>
      <button
        mat-icon-button
        type="button"
        mat-dialog-close
        aria-label="Close"
        class="!-mr-1 !-mt-1 shrink-0 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
      >
        <mat-icon>close</mat-icon>
      </button>
    </h2>

    <mat-dialog-content
      class="holiday-dialog-content !m-0 flex max-h-[min(72vh,720px)] min-h-0 flex-1 flex-col overflow-hidden !px-8 !pb-8 !pt-6"
    >
      <div
        class="mb-6 flex shrink-0 items-center justify-center gap-4 rounded-xl bg-slate-50 px-6 py-4 dark:bg-slate-800/80"
      >
        <button
          mat-icon-button
          type="button"
          (click)="shiftYear(-1)"
          [disabled]="loading()"
          aria-label="Previous year"
          class="!h-11 !w-11 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <mat-icon>chevron_left</mat-icon>
        </button>
        <span
          class="min-w-[5.5rem] text-center text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white"
        >
          {{ year() }}
        </span>
        <button
          mat-icon-button
          type="button"
          (click)="shiftYear(1)"
          [disabled]="loading()"
          aria-label="Next year"
          class="!h-11 !w-11 text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
        >
          <mat-icon>chevron_right</mat-icon>
        </button>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto overflow-x-auto">
        @if (loading()) {
          <div class="flex flex-col items-center justify-center gap-4 py-20 text-slate-500">
            <mat-spinner diameter="48" />
            <span class="text-base">Loading holidays…</span>
          </div>
        } @else if (error()) {
          <p
            class="rounded-xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          >
            {{ error() }}
          </p>
        } @else if (!rows().length) {
          <p class="py-16 text-center text-base text-slate-500 dark:text-slate-400">No holidays for this year.</p>
        } @else {
          <div
            class="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-600 dark:bg-slate-900/50"
          >
            <table mat-table [dataSource]="rows()" class="holiday-table w-full min-w-[640px]">
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>Date</th>
                <td mat-cell *matCellDef="let row" class="tabular-nums text-slate-700 dark:text-slate-200">
                  {{ row.date }}
                </td>
              </ng-container>
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Name</th>
                <td mat-cell *matCellDef="let row" class="font-medium text-slate-900 dark:text-slate-50">
                  {{ row.name }}
                </td>
              </ng-container>
              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef>Type</th>
                <td mat-cell *matCellDef="let row">
                  <span
                    class="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {{ row.type }}
                  </span>
                </td>
              </ng-container>
              <ng-container matColumnDef="flexibility">
                <th mat-header-cell *matHeaderCellDef>Flexibility</th>
                <td mat-cell *matCellDef="let row">
                  <span
                    class="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {{ row.flexibility }}
                  </span>
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="displayedColumns" class="holiday-header-row"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns" class="holiday-data-row"></tr>
            </table>
          </div>
        }
      </div>
    </mat-dialog-content>
  `,
  styles: `
    :host {
      display: block;
    }

    :host ::ng-deep .holiday-dialog-title {
      flex-shrink: 0;
    }

    :host ::ng-deep .holiday-dialog-content.mat-mdc-dialog-content {
      padding-top: 1.5rem;
    }

    :host ::ng-deep .holiday-table .mat-mdc-header-cell {
      padding: 1rem 1.25rem;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: rgb(71 85 105);
      background: rgb(248 250 252);
      border-bottom: 1px solid rgb(226 232 240);
    }

    :host-context(.dark) ::ng-deep .holiday-table .mat-mdc-header-cell {
      color: rgb(203 213 225);
      background: rgb(30 41 59 / 0.95);
      border-bottom-color: rgb(51 65 85);
    }

    :host ::ng-deep .holiday-table .mat-mdc-cell {
      padding: 1rem 1.25rem;
      font-size: 0.9375rem;
      vertical-align: middle;
    }

    :host ::ng-deep .holiday-table .mat-mdc-header-row {
      height: auto;
    }

    :host ::ng-deep .holiday-table .mat-mdc-row {
      border-bottom: 1px solid rgb(241 245 249);
    }

    :host-context(.dark) ::ng-deep .holiday-table .mat-mdc-row {
      border-bottom-color: rgb(51 65 85 / 0.6);
    }

    :host ::ng-deep .holiday-table .holiday-data-row:hover {
      background: rgb(248 250 252);
    }

    :host-context(.dark) ::ng-deep .holiday-table .holiday-data-row:hover {
      background: rgb(30 41 59 / 0.65);
    }
  `,
})
export class HolidayListDialogComponent {
  private readonly api = inject(HolidayApiService);

  readonly year = signal(new Date().getFullYear());
  readonly rows = signal<Holiday[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly displayedColumns: string[] = ['date', 'name', 'type', 'flexibility'];

  constructor() {
    this.load();
  }

  shiftYear(delta: number): void {
    this.year.update((y) => y + delta);
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .list(this.year())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (list) => this.rows.set(list),
        error: () => this.error.set('Could not load holidays. Is the API running?'),
      });
  }
}
