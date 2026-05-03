import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { startWith } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { WorkEntry, WorkEntryType } from '../../core/models/work-entry.model';
import { LeaveCategoryOption } from '../../core/models/leave-meta.model';
import { MetaApiService } from '../../core/services/meta-api.service';
import { WorkEntryApiService } from '../../core/services/work-entry-api.service';

export interface EntryDialogData {
  date: string;
  entry: WorkEntry | null;
}

@Component({
  selector: 'app-entry-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatIconModule,
  ],
  template: `
    <h2
      mat-dialog-title
      class="!m-0 !flex !items-center !justify-between !gap-4 !px-8 !pb-3 !pt-7 !text-lg sm:!text-xl !font-semibold !leading-snug !text-slate-900 dark:!text-slate-50"
    >
      <span>{{ data.entry ? 'Edit work entry' : 'Add work entry' }}</span>
      <button
        mat-icon-button
        type="button"
        mat-dialog-close="false"
        aria-label="Close"
        class="!shrink-0 !-mr-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <mat-icon>close</mat-icon>
      </button>
    </h2>

    <mat-dialog-content
      class="entry-modal-body !mx-0 !max-h-[min(70vh,32rem)] !px-8 !pb-6 !pt-2"
    >
      <form [formGroup]="form" class="entry-modal-form flex flex-col">
        <div class="entry-row">
          <div class="entry-row-label-col">
            <span id="entry-lbl-date" class="entry-row-label">Date</span>
          </div>
          <div class="entry-row-field">
            <mat-form-field
              appearance="outline"
              class="entry-field-inner w-full"
              subscriptSizing="fixed"
              hideRequiredMarker
            >
              <input
                matInput
                type="date"
                formControlName="date"
                aria-labelledby="entry-lbl-date"
              />
              @if (form.controls.date.invalid && form.controls.date.touched) {
                <mat-error>Choose a date</mat-error>
              }
            </mat-form-field>
          </div>
        </div>

        <div class="entry-row">
          <div class="entry-row-label-col">
            <span id="entry-lbl-type" class="entry-row-label">Type</span>
          </div>
          <div class="entry-row-field">
            <mat-form-field
              appearance="outline"
              class="entry-field-inner w-full"
              subscriptSizing="fixed"
              hideRequiredMarker
            >
              <mat-select
                formControlName="type"
                panelClass="entry-type-select-panel"
                aria-labelledby="entry-lbl-type"
              >
                @for (t of types; track t) {
                  <mat-option [value]="t">{{ typeLabel(t) }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>
        </div>

        @if (selectedType() === 'LEAVE' && leaveCategories().length > 0) {
          <div class="entry-row">
            <div class="entry-row-label-col">
              <span id="entry-lbl-leave-cat" class="entry-row-label">Leave category</span>
            </div>
            <div class="entry-row-field">
              <mat-form-field
                appearance="outline"
                class="entry-field-inner w-full"
                subscriptSizing="fixed"
                hideRequiredMarker
              >
                <mat-select
                  formControlName="leaveCategory"
                  panelClass="entry-type-select-panel"
                  aria-labelledby="entry-lbl-leave-cat"
                >
                  @for (c of leaveCategories(); track c.code) {
                    <mat-option [value]="c.code">{{ c.label }} ({{ c.shortLabel }}) — {{ c.quota }}d</mat-option>
                  }
                </mat-select>
                @if (form.controls.leaveCategory.invalid && form.controls.leaveCategory.touched) {
                  <mat-error>Select a leave category</mat-error>
                }
              </mat-form-field>
            </div>
          </div>
        }

        @if (selectedType() === 'LEAVE') {
          <div class="entry-row">
            <div class="entry-row-label-col">
              <span id="entry-lbl-leave-desc" class="entry-row-label">Leave description</span>
            </div>
            <div class="entry-row-field">
              <mat-form-field
                appearance="outline"
                class="entry-field-inner w-full"
                subscriptSizing="fixed"
              >
                <input
                  matInput
                  formControlName="leaveType"
                  placeholder="Optional (e.g. half day)"
                  autocomplete="off"
                  aria-labelledby="entry-lbl-leave-desc"
                />
              </mat-form-field>
            </div>
          </div>
        }

        <div class="entry-row entry-row--tall">
          <div class="entry-row-label-col entry-row-label-col--top">
            <span id="entry-lbl-notes" class="entry-row-label">Notes</span>
          </div>
          <div class="entry-row-field">
            <mat-form-field appearance="outline" class="entry-field-inner w-full" subscriptSizing="fixed">
              <textarea
                matInput
                rows="4"
                formControlName="notes"
                placeholder="Optional context for this day"
                aria-labelledby="entry-lbl-notes"
              ></textarea>
            </mat-form-field>
          </div>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions
      align="end"
      class="!m-0 !flex !flex-wrap !items-center !justify-between !gap-3 !border-t !border-slate-200 !px-8 !py-5 dark:!border-slate-700"
    >
      <div class="flex min-h-[40px] items-center">
        @if (data.entry) {
          <button
            mat-button
            type="button"
            color="warn"
            [disabled]="saving()"
            (click)="remove()"
            class="!text-sm !font-normal !text-red-600/90 hover:!bg-red-50 dark:!text-red-400 dark:hover:!bg-red-950/40"
          >
            Delete
          </button>
        }
      </div>

      <div class="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          mat-button
          type="button"
          [disabled]="saving()"
          (click)="ref.close(false)"
          class="!text-slate-600 !font-normal hover:!bg-slate-100 dark:!text-slate-400 dark:hover:!bg-slate-800"
        >
          Cancel
        </button>
        <button
          mat-flat-button
          color="primary"
          type="button"
          [disabled]="saving() || form.invalid"
          (click)="save()"
          class="!min-w-[6.5rem] !px-5 !font-semibold !shadow-sm"
        >
          Save
        </button>
      </div>
    </mat-dialog-actions>
  `,
  styles: `
    :host {
      display: block;
    }

    .entry-modal-form {
      gap: 0;
    }

    .entry-row {
      display: grid;
      grid-template-columns: minmax(6.75rem, 8.25rem) minmax(0, 1fr);
      align-items: stretch;
      border: 1px solid rgb(226 232 240);
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
    }

    :host-context(.dark) .entry-row {
      border-color: rgb(51 65 85);
      background: rgb(15 23 42);
    }

    .entry-row + .entry-row {
      margin-top: 0.85rem;
    }

    .entry-row-label-col {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 0.65rem 0.75rem 0.65rem 0.85rem;
      background: rgb(248 250 252);
      border-right: 1px solid rgb(226 232 240);
    }

    .entry-row-label-col--top {
      align-items: flex-start;
      padding-top: 0.85rem;
    }

    :host-context(.dark) .entry-row-label-col {
      background: rgb(30 41 59);
      border-right-color: rgb(51 65 85);
    }

    .entry-row-label {
      font-size: 0.8125rem;
      font-weight: 600;
      line-height: 1.3;
      color: rgb(51 65 85);
      text-align: right;
    }

    :host-context(.dark) .entry-row-label {
      color: rgb(203 213 225);
    }

    .entry-row-field {
      min-width: 0;
      padding: 0.4rem 0.65rem 0.45rem 0.75rem;
      background: #fff;
    }

    :host-context(.dark) .entry-row-field {
      background: rgb(15 23 42);
    }

    :host ::ng-deep .entry-modal-body .entry-field-inner.mat-mdc-form-field {
      width: 100%;
      display: block;
      margin: 0;
    }

    /* No floating label: keep input/select content clear of outline leading edge */
    :host ::ng-deep .entry-modal-body .entry-field-inner .mat-mdc-form-field-infix {
      padding-top: 0.55rem;
      padding-bottom: 0.55rem;
      min-height: 2.5rem;
    }

    :host ::ng-deep .entry-modal-body .entry-row--tall .entry-field-inner .mat-mdc-form-field-infix {
      padding-top: 0.5rem;
      padding-bottom: 0.5rem;
    }

    :host ::ng-deep .entry-modal-body .entry-row--tall textarea.mat-mdc-input-element {
      min-height: 5rem;
      line-height: 1.45;
    }
  `,
})
export class EntryModalComponent {
  readonly data = inject<EntryDialogData>(MAT_DIALOG_DATA);
  readonly ref = inject(MatDialogRef<EntryModalComponent, boolean>);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(WorkEntryApiService);
  private readonly meta = inject(MetaApiService);
  private readonly snack = inject(MatSnackBar);

  readonly types: WorkEntryType[] = ['OFFICE', 'WFH', 'LEAVE', 'HOLIDAY'];
  readonly saving = signal(false);
  readonly leaveCategories = signal<LeaveCategoryOption[]>([]);

  readonly form = this.fb.nonNullable.group({
    date: [this.data.date, Validators.required],
    type: [this.data.entry?.type ?? 'OFFICE', Validators.required],
    leaveCategory: [this.data.entry?.leaveCategory ?? ''],
    leaveType: [this.data.entry?.leaveType ?? ''],
    notes: [this.data.entry?.notes ?? ''],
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

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const needCat = v.type === 'LEAVE' && this.leaveCategories().length > 0;
    const body = {
      date: v.date,
      type: v.type,
      leaveCategory:
        v.type === 'LEAVE' && needCat && v.leaveCategory?.trim() ? v.leaveCategory.trim() : null,
      leaveType: v.type === 'LEAVE' && v.leaveType?.trim() ? v.leaveType.trim() : null,
      notes: v.notes?.trim() ? v.notes.trim() : null,
    };
    this.saving.set(true);
    const req$ = this.data.entry ? this.api.update(this.data.entry.id, body) : this.api.create(body);
    req$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.snack.open('Saved', 'Dismiss', { duration: 2500, panelClass: ['snackbar-success'] });
          this.ref.close(true);
        },
        error: () =>
          this.snack.open('Could not save entry', 'Dismiss', { duration: 4000, panelClass: ['snackbar-error'] }),
      });
  }

  remove(): void {
    if (!this.data.entry) {
      return;
    }
    this.saving.set(true);
    this.api
      .delete(this.data.entry.id)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.snack.open('Deleted', 'Dismiss', { duration: 2000, panelClass: ['snackbar-success'] });
          this.ref.close(true);
        },
        error: () =>
          this.snack.open('Could not delete', 'Dismiss', { duration: 4000, panelClass: ['snackbar-error'] }),
      });
  }
}
