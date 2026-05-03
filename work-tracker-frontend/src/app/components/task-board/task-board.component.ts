import {
  CdkDragDrop,
  CDK_DRAG_CONFIG,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Task, TaskStatus } from '../../core/models/task.model';
import { TaskApiService } from '../../core/services/task-api.service';

/** Snappy drag: no start delay, elevated preview. */
const DRAG_CONFIG = {
  dragStartDelay: 0,
  zIndex: 10000,
  previewClass: 'task-kanban-drag-preview',
};

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [DragDropModule, MatCardModule, MatButtonModule, MatIconModule, MatSnackBarModule, MatProgressSpinnerModule],
  providers: [{ provide: CDK_DRAG_CONFIG, useValue: DRAG_CONFIG }],
  template: `
    @if (loading()) {
      <div class="flex justify-center py-16">
        <mat-spinner diameter="44" />
      </div>
    } @else {
      <div cdkDropListGroup class="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
        @for (col of columns; track col.status) {
          <div
            class="kanban-col flex min-h-[280px] flex-col rounded-2xl border border-slate-200/90 bg-slate-100/90 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/70 md:min-h-[320px]"
          >
            <div class="mb-3 flex items-center justify-between gap-2 px-0.5">
              <h3 class="text-[0.8125rem] font-bold tracking-wide text-slate-700 dark:text-slate-200 sm:text-sm">
                {{ col.label }}
              </h3>
              <span
                class="rounded-full bg-white px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-700 shadow-sm dark:bg-slate-800 dark:text-slate-200"
              >
                {{ countFor(col.status)() }}
              </span>
            </div>

            <div
              cdkDropList
              [id]="col.status"
              [cdkDropListData]="listFor(col.status)()"
              (cdkDropListDropped)="drop($event)"
              class="flex min-h-[180px] flex-1 flex-col gap-1.5"
            >
              @for (task of listFor(col.status)(); track task.id) {
                <mat-card
                  cdkDrag
                  [cdkDragData]="task"
                  class="!rounded-lg cursor-grab border border-slate-200/90 bg-white shadow-sm transition-shadow duration-150 active:cursor-grabbing hover:shadow-md dark:border-slate-700/90 dark:bg-slate-900/95"
                >
                  <ng-template cdkDragPlaceholder>
                    <div
                      class="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/80 py-6 dark:border-slate-600 dark:bg-slate-800/40"
                    ></div>
                  </ng-template>
                  <mat-card-content class="!px-3 !py-2">
                    <div class="flex items-start gap-2">
                      <mat-icon
                        class="pointer-events-none mt-0.5 shrink-0 text-base leading-none text-slate-400 dark:text-slate-500"
                        >drag_indicator</mat-icon
                      >
                      <div class="min-w-0 flex-1">
                        <p class="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-50">
                          {{ task.title }}
                        </p>
                        @if (task.description) {
                          <p class="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {{ task.description }}
                          </p>
                        }
                      </div>
                    </div>
                  </mat-card-content>
                </mat-card>
              }
              @if (listFor(col.status)().length === 0) {
                <div
                  class="pointer-events-none flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300/80 py-10 text-center text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:border-slate-600 dark:text-slate-500"
                >
                  Drop here
                </div>
              }
            </div>
          </div>
        }
      </div>
    }
  `,
  styles: `
    :host ::ng-deep .task-kanban-drag-preview {
      opacity: 0.92;
      box-shadow:
        0 12px 28px rgba(15, 23, 42, 0.18),
        0 4px 8px rgba(15, 23, 42, 0.08);
    }
    :host-context(.dark) ::ng-deep .task-kanban-drag-preview {
      box-shadow:
        0 12px 28px rgba(0, 0, 0, 0.45),
        0 4px 8px rgba(0, 0, 0, 0.25);
    }
    :host ::ng-deep .cdk-drag-animating {
      transition: transform 160ms cubic-bezier(0, 0, 0.2, 1);
    }
    :host ::ng-deep .cdk-drop-list-dragging .mat-mdc-card:not(.cdk-drag-placeholder) {
      transition: transform 160ms cubic-bezier(0, 0, 0.2, 1);
    }
  `,
})
export class TaskBoardComponent {
  private readonly api = inject(TaskApiService);
  private readonly snack = inject(MatSnackBar);

  readonly loading = signal(false);

  readonly todo = signal<Task[]>([]);
  readonly inProgress = signal<Task[]>([]);
  readonly done = signal<Task[]>([]);

  readonly columns: { status: TaskStatus; label: string }[] = [
    { status: 'TODO', label: 'TODO' },
    { status: 'IN_PROGRESS', label: 'IN PROGRESS' },
    { status: 'DONE', label: 'DONE' },
  ];

  constructor() {
    this.reload(false);
  }

  listFor(status: TaskStatus) {
    switch (status) {
      case 'TODO':
        return this.todo;
      case 'IN_PROGRESS':
        return this.inProgress;
      case 'DONE':
        return this.done;
      default:
        return this.todo;
    }
  }

  countFor(status: TaskStatus) {
    return () => this.listFor(status)().length;
  }

  reload(silent = false): void {
    if (!silent) {
      this.loading.set(true);
    }
    this.api.list().subscribe({
      next: (tasks) => {
        this.todo.set(tasks.filter((t) => t.status === 'TODO'));
        this.inProgress.set(tasks.filter((t) => t.status === 'IN_PROGRESS'));
        this.done.set(tasks.filter((t) => t.status === 'DONE'));
      },
      error: () => this.snack.open('Failed to load tasks', 'Dismiss', { duration: 4000, panelClass: ['snackbar-error'] }),
      complete: () => {
        if (!silent) {
          this.loading.set(false);
        }
      },
    });
  }

  drop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      const status = event.container.id as TaskStatus;
      const data = [...event.container.data];
      moveItemInArray(data, event.previousIndex, event.currentIndex);
      this.setList(status, data);
      return;
    }

    const prevData = [...event.previousContainer.data];
    const nextData = [...event.container.data];
    const moved = prevData[event.previousIndex];
    const newStatus = event.container.id as TaskStatus;

    transferArrayItem(prevData, nextData, event.previousIndex, event.currentIndex);
    moved.status = newStatus;

    this.setList(event.previousContainer.id as TaskStatus, prevData);
    this.setList(newStatus, nextData);

    this.api
      .update(moved.id, {
        title: moved.title,
        description: moved.description,
        status: newStatus,
      })
      .subscribe({
        next: (updated) => {
          Object.assign(moved, updated);
        },
        error: () => {
          this.snack.open('Could not update task status', 'Dismiss', {
            duration: 4000,
            panelClass: ['snackbar-error'],
          });
          this.reload(true);
        },
      });
  }

  private setList(status: TaskStatus, tasks: Task[]): void {
    switch (status) {
      case 'TODO':
        this.todo.set(tasks);
        break;
      case 'IN_PROGRESS':
        this.inProgress.set(tasks);
        break;
      case 'DONE':
        this.done.set(tasks);
        break;
    }
  }
}
