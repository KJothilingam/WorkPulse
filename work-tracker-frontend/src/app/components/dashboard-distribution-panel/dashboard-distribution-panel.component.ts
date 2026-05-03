import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Distribution } from '../../core/models/dashboard.model';

@Component({
  selector: 'app-dashboard-distribution-panel',
  standalone: true,
  imports: [MatIconModule],
  template: `
    @if (distribution(); as d) {
      <div
        class="h-full rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 p-6 shadow-sm flex flex-col justify-center transition-all duration-300 hover:shadow-md"
      >
        <h3 class="text-base font-semibold text-slate-800 dark:text-slate-100 m-0 mb-4 flex items-center gap-2">
          <mat-icon class="!text-xl text-slate-500">donut_large</mat-icon>
          Year mix (counts)
        </h3>
        <p class="text-sm text-slate-500 dark:text-slate-400 m-0 mb-5">
          Same colors as the calendar: office (green), WFH (blue), leave (red).
        </p>
        <ul class="space-y-4 m-0 p-0 list-none">
          <li class="flex items-center justify-between gap-3">
            <span class="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              <span class="h-3 w-3 rounded-full bg-green-600 shrink-0"></span>
              Office
            </span>
            <span class="text-2xl font-bold tabular-nums text-green-600 dark:text-green-400">{{ d.office }}</span>
          </li>
          <li class="flex items-center justify-between gap-3">
            <span class="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              <span class="h-3 w-3 rounded-full bg-blue-600 shrink-0"></span>
              WFH
            </span>
            <span class="text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">{{ d.wfh }}</span>
          </li>
          <li class="flex items-center justify-between gap-3">
            <span class="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
              <span class="h-3 w-3 rounded-full bg-red-600 shrink-0"></span>
              Leave
            </span>
            <span class="text-2xl font-bold tabular-nums text-red-600 dark:text-red-400">{{ d.leave }}</span>
          </li>
        </ul>
      </div>
    }
  `,
})
export class DashboardDistributionPanelComponent {
  readonly distribution = input<Distribution | null>(null);
}
