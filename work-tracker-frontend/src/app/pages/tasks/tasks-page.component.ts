import { Component, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TaskBoardComponent } from '../../components/task-board/task-board.component';
import { TaskStatus } from '../../core/models/task.model';
import { TaskApiService } from '../../core/services/task-api.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    TaskBoardComponent,
  ],
  template: `
    <div class="space-y-8">
      <div>
        <h1 class="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Tasks</h1>
        <p class="text-slate-500 dark:text-slate-400 mt-1">
          Compact cards — drag between columns for an instant status change; the server syncs in the background.
        </p>
      </div>

      <mat-card
        class="!rounded-2xl shadow-md border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-shadow hover:shadow-lg duration-300"
      >
        <mat-card-content class="!pt-6">
          <h2 class="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">New task</h2>
          <form [formGroup]="form" (ngSubmit)="submit()" class="task-new-form flex flex-col">
            <div class="task-field-row">
              <div class="task-field-label-col">
                <span id="task-lbl-title" class="task-field-label">
                  Title<span aria-hidden="true" class="task-req-star">*</span>
                </span>
              </div>
              <div class="task-field-input-col">
                <mat-form-field
                  appearance="outline"
                  class="task-field-inner w-full"
                  subscriptSizing="fixed"
                  hideRequiredMarker
                >
                  <input matInput formControlName="title" aria-labelledby="task-lbl-title" required />
                  @if (form.controls.title.invalid && form.controls.title.touched) {
                    <mat-error>Required</mat-error>
                  }
                </mat-form-field>
              </div>
            </div>

            <div class="task-field-row">
              <div class="task-field-label-col">
                <span id="task-lbl-status" class="task-field-label">
                  Status<span aria-hidden="true" class="task-req-star">*</span>
                </span>
              </div>
              <div class="task-field-input-col">
                <mat-form-field
                  appearance="outline"
                  class="task-field-inner w-full"
                  subscriptSizing="fixed"
                  hideRequiredMarker
                >
                  <mat-select formControlName="status" aria-labelledby="task-lbl-status" panelClass="task-status-select-panel">
                    <mat-option value="TODO">To do</mat-option>
                    <mat-option value="IN_PROGRESS">In progress</mat-option>
                    <mat-option value="DONE">Done</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>
            </div>

            <div class="task-field-row task-field-row--tall">
              <div class="task-field-label-col task-field-label-col--top">
                <span id="task-lbl-description" class="task-field-label">Description</span>
              </div>
              <div class="task-field-input-col">
                <mat-form-field appearance="outline" class="task-field-inner w-full" subscriptSizing="fixed">
                  <textarea
                    matInput
                    rows="3"
                    formControlName="description"
                    placeholder="Optional details"
                    aria-labelledby="task-lbl-description"
                  ></textarea>
                </mat-form-field>
              </div>
            </div>

            <div class="flex justify-end pt-3">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || saving()">
                @if (saving()) {
                  <mat-spinner diameter="22" class="inline-block align-middle" />
                } @else {
                  Add task
                }
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <app-task-board #board />
    </div>
  `,
  styles: `
    .task-new-form {
      gap: 0;
    }

    .task-field-row {
      display: grid;
      grid-template-columns: minmax(5.5rem, 7rem) minmax(0, 1fr);
      align-items: stretch;
      border: 1px solid rgb(226 232 240);
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
    }

    :host-context(.dark) .task-field-row {
      border-color: rgb(51 65 85);
      background: rgb(15 23 42);
    }

    .task-field-row + .task-field-row {
      margin-top: 0.75rem;
    }

    .task-field-label-col {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 0.55rem 0.65rem 0.55rem 0.75rem;
      background: rgb(248 250 252);
      border-right: 1px solid rgb(226 232 240);
    }

    .task-field-label-col--top {
      align-items: flex-start;
      padding-top: 0.75rem;
    }

    :host-context(.dark) .task-field-label-col {
      background: rgb(30 41 59);
      border-right-color: rgb(51 65 85);
    }

    .task-field-label {
      font-size: 0.8125rem;
      font-weight: 600;
      line-height: 1.3;
      color: rgb(51 65 85);
      text-align: right;
    }

    .task-req-star {
      margin-left: 0.15em;
      color: rgb(220 38 38);
    }

    :host-context(.dark) .task-field-label {
      color: rgb(203 213 225);
    }

    :host-context(.dark) .task-req-star {
      color: rgb(248 113 113);
    }

    .task-field-input-col {
      min-width: 0;
      padding: 0.35rem 0.55rem 0.4rem 0.65rem;
      background: #fff;
    }

    :host-context(.dark) .task-field-input-col {
      background: rgb(15 23 42);
    }

    :host ::ng-deep .task-new-form .task-field-inner.mat-mdc-form-field {
      width: 100%;
      display: block;
      margin: 0;
    }

    :host ::ng-deep .task-new-form .task-field-inner .mat-mdc-form-field-infix {
      padding-top: 0.5rem;
      padding-bottom: 0.5rem;
      min-height: 2.4rem;
    }

    :host ::ng-deep .task-new-form .task-field-row--tall .task-field-inner .mat-mdc-form-field-infix {
      padding-top: 0.45rem;
      padding-bottom: 0.45rem;
    }

    :host ::ng-deep .task-new-form .task-field-row--tall textarea.mat-mdc-input-element {
      min-height: 4.25rem;
      line-height: 1.45;
    }
  `,
})
export class TasksPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(TaskApiService);
  private readonly snack = inject(MatSnackBar);
  private readonly board = viewChild(TaskBoardComponent);

  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    description: [''],
    status: ['TODO' as TaskStatus, Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving.set(true);
    this.api
      .create({
        title: v.title.trim(),
        description: v.description?.trim() ? v.description.trim() : null,
        status: v.status,
      })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.snack.open('Task created', 'Dismiss', { duration: 2500, panelClass: ['snackbar-success'] });
          this.form.reset({ title: '', description: '', status: 'TODO' });
          this.board()?.reload(true);
        },
        error: () =>
          this.snack.open('Could not create task', 'Dismiss', { duration: 4000, panelClass: ['snackbar-error'] }),
      });
  }
}
