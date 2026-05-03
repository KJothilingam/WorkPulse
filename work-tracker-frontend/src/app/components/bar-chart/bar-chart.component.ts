import { Component, effect, inject, input, viewChild, ElementRef } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { MonthlyLeave } from '../../core/models/dashboard.model';
import { ThemeService } from '../../core/services/theme.service';

Chart.register(...registerables);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  template: `
    <div
      class="rounded-xl border border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 dark:backdrop-blur-sm p-5 md:p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 w-full"
    >
      <h3 class="text-base md:text-lg font-semibold mb-1 text-slate-800 dark:text-slate-100">
        Monthly leave (this calendar year)
      </h3>
      <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Leave days recorded per month — same red styling as calendar leave.
      </p>
      <div class="relative h-64 min-h-[16rem] w-full md:h-72">
        <canvas #canvas class="!block !h-full !w-full"></canvas>
      </div>
    </div>
  `,
})
export class BarChartComponent {
  readonly monthly = input<MonthlyLeave[] | null>(null);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private chart?: Chart;

  constructor() {
    effect((onCleanup) => {
      const rows = this.monthly();
      const isDark = this.theme.dark();
      const canvasEl = this.canvas()?.nativeElement ?? null;

      onCleanup(() => {
        this.chart?.destroy();
        this.chart = undefined;
      });

      if (!rows?.length || !canvasEl) {
        return;
      }

      requestAnimationFrame(() => {
        if (!canvasEl.isConnected) {
          return;
        }
        this.render(rows, isDark, canvasEl);
      });
    });
  }

  private render(rows: MonthlyLeave[] | null, isDark: boolean, canvas: HTMLCanvasElement): void {
    this.chart?.destroy();
    this.chart = undefined;
    if (!rows?.length) {
      return;
    }
    const el = canvas;
    const ctx = el.getContext('2d');
    if (!ctx) {
      return;
    }
    const text = isDark ? '#e2e8f0' : '#334155';
    const grid = isDark ? '#334155' : '#cbd5e1';
    const labels = rows.map((r) => MONTHS[r.month - 1] ?? String(r.month));
    const data = rows.map((r) => r.leaveCount);

    const gradient = ctx.createLinearGradient(0, 0, 0, 280);
    if (isDark) {
      gradient.addColorStop(0, 'rgba(248, 113, 113, 0.95)');
      gradient.addColorStop(1, 'rgba(185, 28, 28, 0.55)');
    } else {
      gradient.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
      gradient.addColorStop(1, 'rgba(220, 38, 38, 0.65)');
    }

    const cfg: ChartConfiguration = {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Leave days',
            data,
            backgroundColor: gradient,
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: text, maxRotation: 0, font: { weight: 500 } },
            grid: { color: grid },
          },
          y: {
            beginAtZero: true,
            ticks: { color: text, stepSize: 1 },
            grid: { color: grid },
          },
        },
        plugins: {
          legend: { display: false },
        },
      },
    };
    this.chart = new Chart(el, cfg);
    this.chart.resize();
  }
}
