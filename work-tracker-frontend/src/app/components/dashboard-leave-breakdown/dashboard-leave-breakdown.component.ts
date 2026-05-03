import { Component, computed, effect, inject, input, viewChild, ElementRef } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { LeaveBucket } from '../../core/models/dashboard.model';
import { ThemeService } from '../../core/services/theme.service';

Chart.register(...registerables);

/** Donut slice colors aligned with leave policy codes (reference UI). */
const LEAVE_DONUT_COLORS: Record<string, string> = {
  EL: '#ec4899',
  ML: '#7dd3fc',
  SL: '#facc15',
  BL: '#cbd5e1',
  MTL: '#14b8a6',
  ALL: '#dc2626',
};

function colorForCode(code: string, index: number): string {
  return LEAVE_DONUT_COLORS[code] ?? ['#6366f1', '#8b5cf6', '#a855f7', '#c084fc'][index % 4];
}

@Component({
  selector: 'app-dashboard-leave-breakdown',
  standalone: true,
  template: `
    <div
      class="rounded-xl border border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 dark:backdrop-blur-sm p-5 md:p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 w-full"
    >
      <h3 class="text-base md:text-lg font-semibold mb-1 text-slate-800 dark:text-slate-100">
        Available leaves (days)
      </h3>
      <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Consumed vs quota by category — year to date.
      </p>

      @if (!rows().length) {
        <p class="text-sm text-slate-500">No leave configuration loaded.</p>
      } @else {
        <div class="flex flex-col lg:flex-row gap-6 lg:items-stretch">
          <div class="flex-1 min-w-0 flex flex-col items-center lg:items-start">
            <div class="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-3 text-xs text-slate-600 dark:text-slate-300">
              @for (r of chartRows(); track r.code) {
                <span class="inline-flex items-center gap-1.5">
                  <span
                    class="inline-block size-2.5 rounded-sm shrink-0"
                    [style.background]="colorForCode(r.code, $index)"
                  ></span>
                  {{ r.label }}
                </span>
              }
            </div>
            <div
              class="relative mx-auto h-56 w-full min-h-[14rem] max-w-[280px] min-w-[200px] lg:mx-0"
            >
              <canvas #canvas class="block !h-full !w-full max-h-56"></canvas>
              <div
                class="pointer-events-none absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center"
              >
                <span class="text-3xl font-bold tabular-nums text-slate-900 dark:text-white leading-none drop-shadow-sm">{{
                  quotaTotal()
                }}</span>
                <span class="text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400 mt-1"
                  >days quota</span
                >
              </div>
            </div>
          </div>

          <div class="flex-1 min-w-0 overflow-x-auto">
            <table class="w-full text-sm border-collapse">
              <thead>
                <tr class="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200 dark:border-slate-700">
                  <th class="py-2 pr-3 font-medium">Leave type</th>
                  <th class="py-2 pl-3 text-right font-medium whitespace-nowrap">Consumed / available</th>
                </tr>
              </thead>
              <tbody>
                @for (r of rows(); track r.code) {
                  <tr class="border-b border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-100">
                    <td class="py-2.5 pr-3 font-medium">
                      {{ r.label }}
                      <span class="text-slate-500 font-normal">({{ r.shortLabel }})</span>
                    </td>
                    <td class="py-2.5 pl-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                      {{ r.consumed }} / {{ r.available }}
                    </td>
                  </tr>
                }
                <tr class="font-semibold text-slate-900 dark:text-white">
                  <td class="py-3 pr-3">Total leaves</td>
                  <td class="py-3 pl-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                    {{ totalConsumed() }} / {{ totalRemaining() }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `,
})
export class DashboardLeaveBreakdownComponent {
  readonly breakdown = input<LeaveBucket[] | null>(null);
  readonly quotaTotal = input(0);
  /** When set (from API summary), footer totals match all leave days; per-category rows may omit legacy uncategorized. */
  readonly ytdLeaveDays = input<number | undefined>(undefined);
  readonly remainingLeaveDays = input<number | undefined>(undefined);

  readonly rows = computed(() => this.breakdown() ?? []);

  /** Donut uses quota shares (reference layout); excludes zero-quota slices for readability. */
  readonly chartRows = computed(() => this.rows().filter((r) => r.quota > 0));

  readonly totalConsumed = computed(() => {
    const ytd = this.ytdLeaveDays();
    if (ytd !== undefined) {
      return ytd;
    }
    return this.rows().reduce((s, r) => s + r.consumed, 0);
  });

  readonly totalRemaining = computed(() => {
    const rem = this.remainingLeaveDays();
    if (rem !== undefined) {
      return rem;
    }
    return Math.max(0, this.quotaTotal() - this.totalConsumed());
  });

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private chart?: Chart<'doughnut', number[], unknown>;

  constructor() {
    effect((onCleanup) => {
      const chartRows = this.chartRows();
      const isDark = this.theme.dark();
      this.quotaTotal();
      const canvasEl = this.canvas()?.nativeElement ?? null;

      onCleanup(() => {
        this.chart?.destroy();
        this.chart = undefined;
      });

      if (!chartRows.length || !canvasEl) {
        return;
      }

      requestAnimationFrame(() => {
        if (!canvasEl.isConnected) {
          return;
        }
        this.render(chartRows, isDark, canvasEl);
      });
    });
  }

  colorForCode = colorForCode;

  private render(rows: LeaveBucket[], isDark: boolean, canvas: HTMLCanvasElement): void {
    this.chart?.destroy();
    this.chart = undefined;
    const el = canvas;
    if (!rows.length) {
      return;
    }
    const text = isDark ? '#e2e8f0' : '#334155';
    const grid = isDark ? '#334155' : '#e2e8f0';
    const data = rows.map((r) => r.quota);
    const labels = rows.map((r) => r.label);
    const colors = rows.map((r, i) => colorForCode(r.code, i));

    const cfg: ChartConfiguration<'doughnut'> = {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: colors,
            borderColor: grid,
            borderWidth: 2,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const r = rows[ctx.dataIndex];
                return `${r.consumed} used · ${r.available} left (${r.quota} quota)`;
              },
            },
          },
        },
      },
    };
    this.chart = new Chart(el, cfg);
    this.chart.resize();
  }
}
