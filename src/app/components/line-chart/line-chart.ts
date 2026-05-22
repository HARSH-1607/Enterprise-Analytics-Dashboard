import { Component, signal, computed, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

interface DataPoint {
  label: string;
  value: number;
}

@Component({
  selector: 'app-line-chart',
  imports: [CommonModule],
  template: `
    <div class="glass-card chart-container">
      <div class="chart-header">
        <div class="header-left">
          <h3 class="chart-title">Revenue Stream</h3>
          <span class="chart-subtitle">Gross inflows over time</span>
        </div>
        <div class="timeline-tabs">
          @for (tab of tabs; track tab) {
            <button 
              class="tab-btn" 
              [class.active]="selectedTab() === tab" 
              (click)="selectedTab.set(tab)"
            >
              {{ tab }}
            </button>
          }
          <div class="tab-indicator" [ngStyle]="indicatorStyle()"></div>
        </div>
      </div>

      <div class="chart-wrapper" ref="wrapper">
        <svg 
          #chartSvg
          width="100%" 
          height="100%" 
          viewBox="0 0 600 250" 
          preserveAspectRatio="none"
          (mousemove)="onMouseMove($event)"
          (mouseleave)="onMouseLeave()"
          class="svg-element"
        >
          <defs>
            <linearGradient id="chart-line-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0"/>
            </linearGradient>
            <filter id="glow-filter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          <!-- Background Horizontal Gridlines -->
          @for (grid of gridLines(); track grid.y) {
            <line 
              x1="45" 
              [attr.y1]="grid.y" 
              x2="585" 
              [attr.y2]="grid.y" 
              stroke="var(--border-color)" 
              stroke-width="1"
              [attr.stroke-dasharray]="grid.dash ? '4,4' : '0'"
            />
            <text 
              x="30" 
              [attr.y]="grid.y + 4" 
              class="grid-label" 
              text-anchor="end"
            >
              {{ grid.label }}
            </text>
          }

          <!-- Bottom X-Axis line -->
          <line x1="45" y1="210" x2="585" y2="210" stroke="var(--border-color)" stroke-width="1" />

          <!-- SVG Gradient Fill Area under the curve -->
          <polygon 
            [attr.points]="svgFillPoints()" 
            fill="url(#chart-line-gradient)"
          />

          <!-- Drawing Line Path -->
          <polyline 
            [attr.points]="svgLinePoints()" 
            fill="none" 
            stroke="var(--primary)" 
            stroke-width="3" 
            stroke-linecap="round"
            stroke-linejoin="round"
          />

          <!-- X-Axis text labels -->
          @for (pt of currentCoordinates(); track pt.index) {
            @if (pt.index % labelStep() === 0) {
              <text 
                [attr.x]="pt.x" 
                y="230" 
                class="grid-label text-center" 
                text-anchor="middle"
              >
                {{ pt.label }}
              </text>
            }
          }

          <!-- Hover Indicator Interactive Elements -->
          @if (activePoint(); as pt) {
            <!-- Vertical Hover line -->
            <line 
              [attr.x1]="pt.x" 
              y1="25" 
              [attr.x2]="pt.x" 
              y2="210" 
              stroke="var(--primary)" 
              stroke-width="1.5" 
              stroke-dasharray="3,3"
            />
            
            <!-- Target Outer Ring -->
            <circle 
              [attr.cx]="pt.x" 
              [attr.cy]="pt.y" 
              r="7" 
              fill="var(--bg-primary)" 
              stroke="var(--primary)" 
              stroke-width="2.5" 
              filter="url(#glow-filter)"
            />
            <!-- Target Inner Ring -->
            <circle 
              [attr.cx]="pt.x" 
              [attr.cy]="pt.y" 
              r="3" 
              fill="var(--primary)" 
            />
          }
        </svg>

        <!-- Hover Glassmorphic Floating Tooltip -->
        @if (activePoint(); as pt) {
          <div 
            class="chart-tooltip"
            [ngStyle]="{
              'left.px': tooltipPosition().x,
              'top.px': tooltipPosition().y
            }"
          >
            <div class="tooltip-header">
              <span class="tooltip-time">{{ pt.label }}</span>
              <span class="badge badge-success font-xs">Live</span>
            </div>
            <div class="tooltip-value">
              <span class="val-label">Gross Rev</span>
              <span class="val-num">{{ formatCurrency(pt.value) }}</span>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .chart-container {
      display: flex;
      flex-direction: column;
      height: 330px;
      padding: 1.5rem;
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.25rem;
    }

    .chart-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .chart-subtitle {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 0.125rem;
      display: block;
    }

    .timeline-tabs {
      background: var(--bg-tertiary);
      border-radius: var(--radius-sm);
      display: flex;
      padding: 2px;
      position: relative;
      border: 1px solid var(--border-color);
    }

    .tab-btn {
      color: var(--text-secondary);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.35rem 0.85rem;
      border-radius: 6px;
      position: relative;
      z-index: 2;
      transition: color var(--transition-fast);
      width: 60px;
      text-align: center;
    }

    .tab-btn.active {
      color: var(--text-primary);
    }

    .tab-indicator {
      position: absolute;
      top: 2px;
      bottom: 2px;
      left: 2px;
      width: 60px;
      background: var(--bg-secondary);
      box-shadow: var(--shadow-sm);
      border-radius: 6px;
      z-index: 1;
      transition: transform var(--transition-normal) cubic-bezier(0.16, 1, 0.3, 1);
    }

    .chart-wrapper {
      flex: 1;
      position: relative;
      overflow: visible;
      margin-top: 0.5rem;
    }

    .svg-element {
      overflow: visible;
    }

    .grid-label {
      font-size: 0.6875rem;
      fill: var(--text-muted);
      font-weight: 500;
    }

    .chart-tooltip {
      position: absolute;
      background: rgba(17, 24, 39, 0.85);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border: 1px solid var(--border-hover);
      border-radius: var(--radius-sm);
      padding: 0.65rem 0.85rem;
      pointer-events: none;
      z-index: 100;
      box-shadow: var(--shadow-md);
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      min-width: 140px;
      transform: translate(-50%, -105%);
      transition: left 0.1s ease-out, top 0.1s ease-out;
      animation: scaleUp 0.15s ease-out forwards;
    }

    .tooltip-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }

    .tooltip-time {
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
    }

    .font-xs {
      font-size: 0.625rem !important;
      padding: 0.1rem 0.3rem !important;
    }

    .tooltip-value {
      display: flex;
      flex-direction: column;
      margin-top: 0.15rem;
    }

    .val-label {
      font-size: 0.625rem;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 500;
    }

    .val-num {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text-primary);
    }
  `]
})
export class LineChart {
  @ViewChild('chartSvg') chartSvg!: ElementRef<SVGSVGElement>;

  readonly tabs: ('Day' | 'Week' | 'Month')[] = ['Day', 'Week', 'Month'];
  readonly selectedTab = signal<'Day' | 'Week' | 'Month'>('Month');
  
  // Track Hover states
  readonly hoverIndex = signal<number | null>(null);

  // Tab dynamic CSS styling mapping
  readonly indicatorStyle = computed(() => {
    const tabs = ['Day', 'Week', 'Month'];
    const idx = tabs.indexOf(this.selectedTab());
    return {
      transform: `translateX(${idx * 60}px)`
    };
  });

  // Multithreaded timelines dataset
  readonly dataSets = computed<{ [key: string]: DataPoint[] }>(() => ({
    Day: [
      { label: '02:00', value: 4200 },
      { label: '04:00', value: 3800 },
      { label: '06:00', value: 5100 },
      { label: '08:00', value: 8900 },
      { label: '10:00', value: 12500 },
      { label: '12:00', value: 11000 },
      { label: '14:00', value: 14200 },
      { label: '16:00', value: 16800 },
      { label: '18:00', value: 15300 },
      { label: '20:00', value: 18900 },
      { label: '22:00', value: 17200 },
      { label: '00:00', value: 11500 }
    ],
    Week: [
      { label: 'Mon', value: 24500 },
      { label: 'Tue', value: 28900 },
      { label: 'Wed', value: 32400 },
      { label: 'Thu', value: 31000 },
      { label: 'Fri', value: 38500 },
      { label: 'Sat', value: 45200 },
      { label: 'Sun', value: 42900 }
    ],
    Month: [
      { label: 'Jan', value: 98000 },
      { label: 'Feb', value: 110000 },
      { label: 'Mar', value: 105000 },
      { label: 'Apr', value: 128000 },
      { label: 'May', value: 135000 },
      { label: 'Jun', value: 142000 },
      { label: 'Jul', value: 139000 },
      { label: 'Aug', value: 148000 },
      { label: 'Sep', value: 161000 },
      { label: 'Oct', value: 155000 },
      { label: 'Nov', value: 172000 },
      { label: 'Dec', value: 189000 }
    ]
  }));

  currentDataSet = computed(() => this.dataSets()[this.selectedTab()]);

  // Chart boundaries
  private readonly plotWidth = 540;  // 585 - 45
  private readonly plotHeight = 185; // 210 - 25
  private readonly minX = 45;
  private readonly minY = 25;
  private readonly maxY = 210;

  // Grid ticks calculations
  gridLines = computed(() => {
    const list = this.currentDataSet();
    const values = list.map(d => d.value);
    const max = Math.max(...values) * 1.1; // 10% buffer
    const min = Math.min(...values) * 0.9;
    const step = (max - min) / 4;

    return Array.from({ length: 5 }).map((_, i) => {
      const val = min + step * i;
      const y = this.maxY - (i / 4) * this.plotHeight;
      return {
        y,
        label: this.formatCompact(val),
        dash: i !== 0
      };
    });
  });

  // SVG coordinate projection
  currentCoordinates = computed(() => {
    const list = this.currentDataSet();
    const values = list.map(d => d.value);
    const max = Math.max(...values) * 1.1;
    const min = Math.min(...values) * 0.9;
    const range = max - min || 1;

    return list.map((d, i) => {
      const x = this.minX + (i / (list.length - 1)) * this.plotWidth;
      const y = this.maxY - ((d.value - min) / range) * this.plotHeight;
      return {
        index: i,
        x,
        y,
        label: d.label,
        value: d.value
      };
    });
  });

  svgLinePoints = computed(() => {
    return this.currentCoordinates()
      .map(pt => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(' ');
  });

  svgFillPoints = computed(() => {
    const points = this.svgLinePoints();
    if (!points) return '';
    return `${points} 585,210 45,210`;
  });

  labelStep = computed(() => {
    const len = this.currentDataSet().length;
    if (len > 10) return 2; // skip labels to avoid overlapping on narrow layouts
    return 1;
  });

  activePoint = computed(() => {
    const idx = this.hoverIndex();
    if (idx === null) return null;
    const coords = this.currentCoordinates();
    return coords[idx] || null;
  });

  tooltipPosition = computed(() => {
    const pt = this.activePoint();
    if (!pt || !this.chartSvg) return { x: 0, y: 0 };
    
    // Find proportional location in wrapper bounding rect
    const list = this.currentDataSet();
    const fractionX = (pt.index / (list.length - 1));
    // SVG fits 100% width, tooltips are inside wrapper.
    // X relative coordinate maps exactly to matching SVG ratio:
    // Left bound is 45, right is 585. Total viewBox width is 600.
    const svgRatioX = pt.x / 600;
    
    return {
      // Scale coordinates relative to local layout element
      x: pt.x,
      y: pt.y - 12
    };
  });

  onMouseMove(event: MouseEvent) {
    if (!this.chartSvg) return;
    const svgEl = this.chartSvg.nativeElement;
    const rect = svgEl.getBoundingClientRect();
    
    // Convert click clientX to SVG internal coordinate system (viewBox is 0..600)
    const localX = ((event.clientX - rect.left) / rect.width) * 600;
    
    // Map local X to index
    const list = this.currentDataSet();
    const normalizedX = (localX - this.minX) / this.plotWidth;
    const index = Math.round(normalizedX * (list.length - 1));
    
    const clampedIndex = Math.max(0, Math.min(list.length - 1, index));
    this.hoverIndex.set(clampedIndex);
  }

  onMouseLeave() {
    this.hoverIndex.set(null);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value);
  }

  private formatCompact(value: number): string {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      compactDisplay: 'short'
    }).format(value);
  }
}
