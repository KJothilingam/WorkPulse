import { Component, effect, inject, input, viewChild, ElementRef } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { DailyHours } from '../../core/models/dashboard.model';
import { ThemeService } from '../../core/services/theme.service';

Chart.register(...registerables);

function axisLabel(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  return Number.isNaN(d.getTime()) ? isoDate : String(d.getDate());
}

@Component({
  selector: 'app-working-hours-chart',
  standalone: true,
  template: `
    <div
      class="rounded-xl border border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 dark:backdrop-blur-sm p-5 md:p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 w-full h-full min-h-[280px]"
    >
      <h3 class="text-base md:text-lg font-semibold mb-1 text-slate-800 dark:text-slate-100">
        Hours worked — last 7 days
      </h3>
      <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Office and WFH days count as a full workday each; leave and holidays are zero.
      </p>
      <div class="relative h-56 min-h-[14rem] w-full md:h-64">
        <canvas #canvas class="!block !h-full !w-full"></canvas>
      </div>
    </div>
  `,
})
export class WorkingHoursChartComponent {
  readonly series = input<DailyHours[] | null>(null);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private chart?: Chart;

  constructor() {
    effect((onCleanup) => {
      const rows = this.series();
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

  private render(rows: DailyHours[] | null, isDark: boolean, canvas: HTMLCanvasElement): void {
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
    const text = isDark ? '#e2e8f0' : '#64748b';
    const grid = isDark ? '#334155' : '#e2e8f0';
    const labels = rows.map((r) => axisLabel(r.date));
    const values = rows.map((r) => r.hours);

    const maxVal = Math.max(1, ...values, 8);
    const yMax = Math.min(24, Math.ceil(maxVal + 1));

    const fill = ctx.createLinearGradient(0, 0, 0, 260);
    if (isDark) {
      fill.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
      fill.addColorStop(1, 'rgba(99, 102, 241, 0.02)');
    } else {
      fill.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
      fill.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
    }

    const line = isDark ? '#a5b4fc' : '#4f46e5';

    const cfg: ChartConfiguration = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Hours',
            data: values,
            borderColor: line,
            backgroundColor: fill,
            tension: 0.35,
            fill: true,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: line,
            pointBorderColor: isDark ? '#0f172a' : '#fff',
            pointBorderWidth: 2,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: {
            ticks: { color: text, maxRotation: 0, font: { size: 11, weight: 500 } },
            grid: { color: grid },
          },
          y: {
            beginAtZero: true,
            suggestedMax: yMax,
            ticks: { color: text, font: { size: 11 } },
            grid: { color: grid },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => {
                const i = items[0]?.dataIndex ?? 0;
                return rows[i]?.date ?? '';
              },
              label: (item) => `${Number(item.raw).toFixed(1)} h`,
            },
          },
        },
      },
    };
    this.chart = new Chart(el, cfg);
    this.chart.resize();
  }
}
