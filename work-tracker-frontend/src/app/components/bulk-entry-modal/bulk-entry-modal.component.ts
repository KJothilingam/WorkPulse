import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { from, startWith } from 'rxjs';
import { concatMap, finalize, toArray } from 'rxjs/operators';
import { WorkEntry, WorkEntryType } from '../../core/models/work-entry.model';
import { LeaveCategoryOption } from '../../core/models/leave-meta.model';
import { MetaApiService } from '../../core/services/meta-api.service';
import { WorkEntryApiService } from '../../core/services/work-entry-api.service';

export interface BulkEntryDialogData {
  dates: string[];
  entries: WorkEntry[];
}

@Component({
  selector: 'app-bulk-entry-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
  ],
  template: `
    <h2
      mat-dialog-title
      class="!m-0 !flex !items-center !justify-between !gap-4 !px-8 !pb-3 !pt-7 !text-lg sm:!text-xl !font-semibold !leading-snug !text-slate-900 dark:!text-slate-50"
    >
      <span>Bulk set days</span>
      <button
        mat-button
        type="button"
        mat-dialog-close="false"
        class="!shrink-0 !-mr-2 !min-w-0 !px-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
      >
        Close
      </button>
    </h2>

    <mat-dialog-content class="!mx-0 !max-h-[min(70vh,28rem)] !px-8 !pb-4 !pt-1">
      <p class="text-sm text-slate-600 dark:text-slate-300 mb-4">
        <span class="font-semibold tabular-nums">{{ dayCount }}</span>
        day{{ dayCount === 1 ? '' : 's' }}:
        <span class="font-mono text-xs">{{ firstDate }}</span>
        @if (dayCount > 1) {
          <span> → </span><span class="font-mono text-xs">{{ lastDate }}</span>
        }
      </p>

      <form [formGroup]="form" class="bulk-form flex flex-col">
        <div class="bulk-row">
          <div class="bulk-label-col">
            <span id="bulk-lbl-type" class="bulk-label">Type</span>
          </div>
          <div class="bulk-field-col">
            <mat-form-field appearance="outline" class="bulk-field-inner w-full" subscriptSizing="fixed" hideRequiredMarker>
              <mat-select formControlName="type" aria-labelledby="bulk-lbl-type" panelClass="bulk-type-select-panel">
                @for (t of types; track t) {
                  <mat-option [value]="t">{{ typeLabel(t) }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>
        </div>

        @if (selectedType() === 'LEAVE' && leaveCategories().length > 0) {
          <div class="bulk-row">
            <div class="bulk-label-col">
              <span id="bulk-lbl-cat" class="bulk-label">Leave category</span>
            </div>
            <div class="bulk-field-col">
              <mat-form-field appearance="outline" class="bulk-field-inner w-full" subscriptSizing="fixed" hideRequiredMarker>
                <mat-select formControlName="leaveCategory" aria-labelledby="bulk-lbl-cat" panelClass="bulk-type-select-panel">
                  @for (c of leaveCategories(); track c.code) {
                    <mat-option [value]="c.code">{{ c.label }} ({{ c.shortLabel }})</mat-option>
                  }
                </mat-select>
                @if (form.controls.leaveCategory.invalid && form.controls.leaveCategory.touched) {
                  <mat-error>Select a category</mat-error>
                }
              </mat-form-field>
            </div>
          </div>
        }

        @if (selectedType() === 'LEAVE') {
          <div class="bulk-row">
            <div class="bulk-label-col">
              <span id="bulk-lbl-lt" class="bulk-label">Leave note</span>
            </div>
            <div class="bulk-field-col">
              <mat-form-field appearance="outline" class="bulk-field-inner w-full" subscriptSizing="fixed">
                <input
                  matInput
                  formControlName="leaveType"
                  placeholder="Optional (e.g. half day)"
                  autocomplete="off"
                  aria-labelledby="bulk-lbl-lt"
                />
              </mat-form-field>
            </div>
          </div>
        }

        <div class="bulk-row bulk-row--tall">
          <div class="bulk-label-col bulk-label-col--top">
            <span id="bulk-lbl-notes" class="bulk-label">Notes</span>
          </div>
          <div class="bulk-field-col">
            <mat-form-field appearance="outline" class="bulk-field-inner w-full" subscriptSizing="fixed">
              <textarea
                matInput
                rows="3"
                formControlName="notes"
                placeholder="Optional — same note on each day"
                aria-labelledby="bulk-lbl-notes"
              ></textarea>
            </mat-form-field>
          </div>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions
      align="end"
      class="!m-0 !flex !flex-wrap !items-center !justify-end !gap-3 !border-t !border-slate-200 !px-8 !py-4 dark:!border-slate-700"
    >
      <button mat-button type="button" [disabled]="saving()" mat-dialog-close="false">Cancel</button>
      <button
        mat-flat-button
        color="primary"
        type="button"
        [disabled]="saving() || form.invalid"
        (click)="apply()"
        class="!min-w-[8rem] !font-semibold"
      >
        Apply to {{ dayCount }} day{{ dayCount === 1 ? '' : 's' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .bulk-form {
      gap: 0;
    }
    .bulk-row {
      display: grid;
      grid-template-columns: minmax(6.75rem, 8.25rem) minmax(0, 1fr);
      align-items: stretch;
      border: 1px solid rgb(226 232 240);
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
    }
    :host-context(.dark) .bulk-row {
      border-color: rgb(51 65 85);
      background: rgb(15 23 42);
    }
    .bulk-row + .bulk-row {
      margin-top: 0.75rem;
    }
    .bulk-label-col {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 0.55rem 0.65rem 0.55rem 0.75rem;
      background: rgb(248 250 252);
      border-right: 1px solid rgb(226 232 240);
    }
    .bulk-label-col--top {
      align-items: flex-start;
      padding-top: 0.75rem;
    }
    :host-context(.dark) .bulk-label-col {
      background: rgb(30 41 59);
      border-right-color: rgb(51 65 85);
    }
    .bulk-label {
      font-size: 0.8125rem;
      font-weight: 600;
      line-height: 1.3;
      color: rgb(51 65 85);
      text-align: right;
    }
    :host-context(.dark) .bulk-label {
      color: rgb(203 213 225);
    }
    .bulk-field-col {
      min-width: 0;
      padding: 0.35rem 0.55rem 0.4rem 0.65rem;
      background: #fff;
    }
    :host-context(.dark) .bulk-field-col {
      background: rgb(15 23 42);
    }
    :host ::ng-deep .bulk-field-inner.mat-mdc-form-field {
      width: 100%;
      display: block;
      margin: 0;
    }
    :host ::ng-deep .bulk-field-inner .mat-mdc-form-field-infix {
      padding-top: 0.5rem;
      padding-bottom: 0.5rem;
      min-height: 2.4rem;
    }
    :host ::ng-deep .bulk-row--tall .bulk-field-inner .mat-mdc-form-field-infix {
      padding-top: 0.45rem;
      padding-bottom: 0.45rem;
    }
    :host ::ng-deep .bulk-row--tall textarea.mat-mdc-input-element {
      min-height: 4rem;
      line-height: 1.45;
    }
  `,
})
export class BulkEntryModalComponent {
  readonly data = inject<BulkEntryDialogData>(MAT_DIALOG_DATA);
  readonly ref = inject(MatDialogRef<BulkEntryModalComponent, boolean>);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(WorkEntryApiService);
  private readonly meta = inject(MetaApiService);
  private readonly snack = inject(MatSnackBar);

  readonly dates = [...new Set(this.data.dates)].sort();
  readonly dayCount = this.dates.length;
  readonly firstDate = this.dates[0] ?? '';
  readonly lastDate = this.dates[this.dates.length - 1] ?? '';

  readonly types: WorkEntryType[] = ['OFFICE', 'WFH', 'LEAVE', 'HOLIDAY'];
  readonly saving = signal(false);
  readonly leaveCategories = signal<LeaveCategoryOption[]>([]);

  private readonly entryByDate = new Map(this.data.entries.map((e) => [e.date, e]));

  readonly form = this.fb.nonNullable.group({
    type: ['OFFICE' as WorkEntryType, Validators.required],
    leaveCategory: [''],
    leaveType: [''],
    notes: [''],
  });

  readonly selectedType = toSignal(
    this.form.controls.type.valueChanges.pipe(startWith(this.form.controls.type.value)),
    { initialValue: this.form.controls.type.value },
  );

  constructor() {
    this.meta.leaveCategories().subscribe({
      next: (cats) => {
        this.leaveCategories.set(cats);
        this.syncLeaveCategoryValidators();
      },
      error: () => this.leaveCategories.set([]),
    });
    this.form.controls.type.valueChanges.subscribe(() => this.syncLeaveCategoryValidators());
  }

  private syncLeaveCategoryValidators(): void {
    const catCtrl = this.form.controls.leaveCategory;
    const needCat = this.form.controls.type.value === 'LEAVE' && this.leaveCategories().length > 0;
    if (needCat) {
      catCtrl.addValidators(Validators.required);
    } else {
      catCtrl.clearValidators();
    }
    catCtrl.updateValueAndValidity({ emitEvent: false });
  }

  typeLabel(t: WorkEntryType): string {
    switch (t) {
      case 'OFFICE':
        return 'Office';
      case 'WFH':
        return 'Work from home';
      case 'LEAVE':
        return 'Leave';
      case 'HOLIDAY':
        return 'Holiday';
      default:
        return t;
    }
  }

  apply(): void {
    if (this.form.invalid || this.dates.length === 0) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const needCat = v.type === 'LEAVE' && this.leaveCategories().length > 0;
    this.saving.set(true);

    from(this.dates)
      .pipe(
        concatMap((date) => {
          const body = {
            date,
            type: v.type,
            leaveCategory:
              v.type === 'LEAVE' && needCat && v.leaveCategory?.trim() ? v.leaveCategory.trim() : null,
            leaveType: v.type === 'LEAVE' && v.leaveType?.trim() ? v.leaveType.trim() : null,
            notes: v.notes?.trim() ? v.notes.trim() : null,
          };
          const existing = this.entryByDate.get(date);
          return existing ? this.api.update(existing.id, body) : this.api.create(body);
        }),
        toArray(),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          this.snack.open(`Updated ${this.dayCount} day${this.dayCount === 1 ? '' : 's'}`, 'Dismiss', {
            duration: 2800,
            panelClass: ['snackbar-success'],
          });
          this.ref.close(true);
        },
        error: () =>
          this.snack.open('Could not apply to all days (stopped at first error)', 'Dismiss', {
            duration: 5000,
            panelClass: ['snackbar-error'],
          }),
      });
  }
}
