import { Component, effect, inject, input, viewChild, ElementRef } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { Distribution } from '../../core/models/dashboard.model';
import { ThemeService } from '../../core/services/theme.service';

Chart.register(...registerables);

@Component({
  selector: 'app-pie-chart',
  standalone: true,
  template: `
    <div
      class="h-full rounded-xl border border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 dark:backdrop-blur-sm p-5 md:p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 w-full"
    >
      <h3 class="text-base md:text-lg font-semibold mb-1 text-slate-800 dark:text-slate-100 text-center lg:text-left">
        Office vs WFH vs Leave
      </h3>
      <p class="text-xs text-slate-500 dark:text-slate-400 mb-4 text-center lg:text-left">
        Matches calendar colors
      </p>
      <div class="relative flex h-56 min-h-[14rem] w-full justify-center md:h-64">
        <canvas #canvas class="!block !h-full !w-full max-h-64 max-w-md"></canvas>
      </div>
    </div>
  `,
})
export class PieChartComponent {
  readonly distribution = input<Distribution | null>(null);
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService);
  private chart?: Chart;

  constructor() {
    effect((onCleanup) => {
      const d = this.distribution();
      const isDark = this.theme.dark();
      const canvasEl = this.canvas()?.nativeElement ?? null;

      onCleanup(() => {
        this.chart?.destroy();
        this.chart = undefined;
      });

      if (!d || !canvasEl) {
        return;
      }

      requestAnimationFrame(() => {
        if (!canvasEl.isConnected) {
          return;
        }
        this.renderDoughnut(d, isDark, canvasEl);
      });
    });
  }

  private renderDoughnut(d: Distribution, isDark: boolean, canvas: HTMLCanvasElement): void {
    this.chart?.destroy();
    this.chart = undefined;
    const el = canvas;
    const text = isDark ? '#e2e8f0' : '#334155';
    const grid = isDark ? '#334155' : '#e2e8f0';
    const cfg: ChartConfiguration = {
      type: 'doughnut',
      data: {
        labels: ['Office', 'WFH', 'Leave'],
        datasets: [
          {
            data: [d.office, d.wfh, d.leave],
            backgroundColor: ['#16a34a', '#2563eb', '#dc2626'],
            borderColor: grid,
            borderWidth: 2,
            hoverOffset: 10,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: text, padding: 14, font: { size: 12, weight: 500 } },
          },
        },
      },
    };
    this.chart = new Chart(el, cfg);
    this.chart.resize();
  }
}
