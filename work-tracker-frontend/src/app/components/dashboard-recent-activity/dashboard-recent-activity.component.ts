import { Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { WorkEntry, WorkEntryType } from '../../core/models/work-entry.model';

@Component({
  selector: 'app-dashboard-recent-activity',
  standalone: true,
  imports: [MatCardModule, MatIconModule],
  template: `
    <mat-card
      class="!rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/90 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
    >
      <mat-card-content class="!p-6">
        <div class="flex items-center gap-2 mb-4">
          <mat-icon class="text-slate-500 dark:text-slate-400">history</mat-icon>
          <h3 class="text-lg font-semibold text-slate-800 dark:text-slate-100 m-0">Recent activity</h3>
        </div>
        @if (entries().length === 0) {
          <p class="text-sm text-slate-500 dark:text-slate-400 m-0">No work entries yet. Add days from the calendar.</p>
        } @else {
          <ul class="space-y-0 divide-y divide-slate-100 dark:divide-slate-800">
            @for (e of entries(); track e.id) {
              <li class="flex flex-wrap items-center gap-3 py-3 first:pt-0">
                <span class="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums w-[7.5rem] shrink-0">
                  {{ e.date }}
                </span>
                <span
                  class="text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-md border shrink-0"
                  [class]="chipClass(e.type)"
                >
                  {{ e.type }}
                </span>
                @if (e.leaveType) {
                  <span class="text-sm text-slate-500 dark:text-slate-400 truncate min-w-0">{{ e.leaveType }}</span>
                }
                @if (e.notes) {
                  <span class="text-sm text-slate-400 dark:text-slate-500 truncate min-w-0 basis-full sm:basis-auto">
                    {{ e.notes }}
                  </span>
                }
              </li>
            }
          </ul>
        }
      </mat-card-content>
    </mat-card>
  `,
})
export class DashboardRecentActivityComponent {
  readonly entries = input<WorkEntry[]>([]);

  chipClass(t: WorkEntryType): string {
    switch (t) {
      case 'OFFICE':
        return 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300 border-green-200/80 dark:border-green-800';
      case 'WFH':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/80 dark:border-blue-800';
      case 'LEAVE':
        return 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border-red-200/80 dark:border-red-900';
      case 'HOLIDAY':
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-600';
    }
  }
}
