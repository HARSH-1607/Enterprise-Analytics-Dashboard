import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-kpi-card',
  imports: [CommonModule],
  template: `
    <div class="glass-card kpi-container" [ngClass]="['glow-card-' + glowType()]">
      <!-- Glow Effect Ring -->
      <div class="radial-glow"></div>
      
      <div class="kpi-header">
        <span class="kpi-title">{{ title() }}</span>
        <div class="kpi-trend-badge" [ngClass]="trend() >= 0 ? 'trend-up' : 'trend-down'">
          @if (trend() >= 0) {
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="12" height="12" stroke-width="2.5">
              <path d="M18 15V9h-6M6 18L18 9" />
            </svg>
          } @else {
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="12" height="12" stroke-width="2.5">
              <path d="M6 9l6 6 6-6" />
            </svg>
          }
          <span>{{ trend() >= 0 ? '+' : '' }}{{ trend() }}%</span>
        </div>
      </div>

      <div class="kpi-content">
        <h2 class="kpi-value">{{ formattedValue() }}</h2>
        
        <!-- Live Custom Mini SVG Sparkline -->
        @if (sparkline() && sparkline().length > 1) {
          <div class="sparkline-container">
            <svg width="100%" height="40" viewBox="0 0 120 40" preserveAspectRatio="none" class="sparkline-svg">
              <defs>
                <linearGradient [id]="'sparkline-grad-' + id" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" [attr.stop-color]="trend() >= 0 ? 'var(--success)' : 'var(--danger)'" stop-opacity="0.3"/>
                  <stop offset="100%" [attr.stop-color]="trend() >= 0 ? 'var(--success)' : 'var(--danger)'" stop-opacity="0.0"/>
                </linearGradient>
              </defs>
              
              <!-- Gradient Area Fill -->
              <polygon 
                [attr.points]="svgFillPoints()" 
                [attr.fill]="'url(#sparkline-grad-' + id + ')'" 
              />
              
              <!-- Stroke Line -->
              <polyline 
                [attr.points]="svgStrokePoints()" 
                fill="none" 
                [attr.stroke]="trend() >= 0 ? 'var(--success)' : 'var(--danger)'" 
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        }
      </div>

      <div class="kpi-footer">
        <span class="footer-desc">{{ description() }}</span>
      </div>
    </div>
  `,
  styles: [`
    .kpi-container {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 155px;
      position: relative;
    }

    .radial-glow {
      position: absolute;
      top: -30px;
      right: -30px;
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: radial-gradient(circle, var(--primary) 0%, transparent 70%);
      opacity: 0.05;
      pointer-events: none;
      transition: opacity var(--transition-normal);
    }

    .kpi-container:hover .radial-glow {
      opacity: 0.12;
    }

    .kpi-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .kpi-title {
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .kpi-trend-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.2rem 0.5rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 700;
    }

    .trend-up {
      background: rgba(16, 185, 129, 0.08);
      color: var(--success);
      border: 1px solid rgba(16, 185, 129, 0.15);
    }

    .trend-down {
      background: rgba(244, 63, 94, 0.08);
      color: var(--danger);
      border: 1px solid rgba(244, 63, 94, 0.15);
    }

    .kpi-content {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      margin-top: 0.5rem;
      margin-bottom: 0.25rem;
      height: 48px;
    }

    .kpi-value {
      font-size: 1.875rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.03em;
      line-height: 1;
    }

    .sparkline-container {
      width: 100px;
      height: 40px;
      position: relative;
    }

    .sparkline-svg {
      overflow: visible;
    }

    .kpi-footer {
      font-size: 0.75rem;
      color: var(--text-muted);
      border-top: 1px solid var(--border-color);
      padding-top: 0.5rem;
      margin-top: 0.25rem;
    }

    .footer-desc {
      font-weight: 500;
    }
  `]
})
export class KpiCard {
  title = input.required<string>();
  value = input.required<number>();
  trend = input<number>(0);
  sparkline = input<number[]>([]);
  isCurrency = input<boolean>(false);
  glowType = input<string>('indigo');
  description = input<string>('vs. previous month');

  // Unique ID for SVG gradient scoping
  readonly id = Math.random().toString(36).substring(2, 9);

  // Dynamic formatting of numerical value
  formattedValue = computed(() => {
    const val = this.value();
    if (this.isCurrency()) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(val);
    }
    return new Intl.NumberFormat('en-US').format(val);
  });

  // Calculate SVG sparkline coordinate points
  private getMinMax = computed(() => {
    const list = this.sparkline();
    if (list.length === 0) return { min: 0, max: 0 };
    const min = Math.min(...list);
    const max = Math.max(...list);
    return { min, max };
  });

  svgStrokePoints = computed(() => {
    const list = this.sparkline();
    if (list.length === 0) return '';
    const { min, max } = this.getMinMax();
    const width = 120;
    const height = 40;
    const padding = 2;

    const points = list.map((val, i) => {
      const x = (i / (list.length - 1)) * width;
      const range = max - min || 1;
      const y = height - ((val - min) / range) * (height - padding * 2) - padding;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return points.join(' ');
  });

  svgFillPoints = computed(() => {
    const strokePoints = this.svgStrokePoints();
    if (!strokePoints) return '';
    const width = 120;
    const height = 40;
    // Append points to close the polygon loop at the bottom base line
    return `${strokePoints} ${width},${height} 0,${height}`;
  });
}
