import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ChannelSegment {
  name: string;
  value: number;
  percentage: number;
  color: string;
  glow: string;
}

@Component({
  selector: 'app-doughnut-chart',
  imports: [CommonModule],
  template: `
    <div class="glass-card doughnut-container glow-card-violet">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">Acquisition</h3>
          <span class="chart-subtitle">Direct vs. Referral channels</span>
        </div>
      </div>

      <div class="chart-content">
        <div class="svg-wrapper">
          <svg width="180" height="180" viewBox="0 0 120 120" class="doughnut-svg">
            <defs>
              <!-- Glowing shadow filters for segments -->
              @for (seg of segments(); track seg.name) {
                <filter [id]="'glow-' + seg.name" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComponentTransfer>
                    <feFuncA type="linear" slope="0.3"/>
                  </feComponentTransfer>
                  <feMerge>
                    <feMergeNode/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              }
            </defs>

            <!-- Background Track -->
            <circle 
              cx="60" 
              cy="60" 
              r="40" 
              fill="none" 
              stroke="var(--bg-tertiary)" 
              stroke-width="12" 
            />

            <!-- Interactive Colored Segments -->
            @for (seg of calculatedSegments(); track seg.name) {
              <circle 
                cx="60" 
                cy="60" 
                r="40" 
                fill="none" 
                [attr.stroke]="seg.color" 
                stroke-width="12"
                [attr.stroke-dasharray]="circumference"
                [attr.stroke-dashoffset]="seg.strokeOffset"
                [attr.transform]="'rotate(' + seg.rotation + ' 60 60)'"
                stroke-linecap="round"
                class="segment-ring"
                [class.hovered]="hoveredSegment() === seg.name"
                [attr.filter]="hoveredSegment() === seg.name ? 'url(#glow-' + seg.name + ')' : ''"
                (mouseenter)="hoveredSegment.set(seg.name)"
                (mouseleave)="hoveredSegment.set(null)"
              />
            }

            <!-- Central Glass Cutout Holes -->
            <circle cx="60" cy="60" r="33" fill="var(--bg-secondary)" />

            <!-- Core Label Display inside hole -->
            <g class="center-labels">
              <text 
                x="60" 
                y="56" 
                text-anchor="middle" 
                class="center-value"
              >
                {{ activePercent() }}%
              </text>
              <text 
                x="60" 
                y="74" 
                text-anchor="middle" 
                class="center-label"
              >
                {{ activeLabel() }}
              </text>
            </g>
          </svg>
        </div>

        <!-- Dynamic legend column -->
        <div class="legend-list">
          @for (seg of segments(); track seg.name) {
            <div 
              class="legend-item" 
              [class.active]="hoveredSegment() === seg.name"
              (mouseenter)="hoveredSegment.set(seg.name)"
              (mouseleave)="hoveredSegment.set(null)"
            >
              <div class="legend-indicator" [ngStyle]="{'background-color': seg.color}"></div>
              <div class="legend-details">
                <span class="legend-name">{{ seg.name }}</span>
                <span class="legend-val">{{ seg.percentage }}%</span>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .doughnut-container {
      display: flex;
      flex-direction: column;
      height: 330px;
      padding: 1.5rem;
    }

    .chart-header {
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

    .chart-content {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2rem;
    }

    .svg-wrapper {
      position: relative;
      width: 180px;
      height: 180px;
    }

    .doughnut-svg {
      overflow: visible;
    }

    .segment-ring {
      transition: stroke-width var(--transition-fast) ease-out, stroke-dashoffset var(--transition-slow), transform var(--transition-slow);
      cursor: pointer;
    }

    .segment-ring:hover, .segment-ring.hovered {
      stroke-width: 15;
    }

    .center-labels {
      pointer-events: none;
    }

    .center-value {
      font-size: 1.25rem;
      font-weight: 800;
      fill: var(--text-primary);
      letter-spacing: -0.02em;
    }

    .center-label {
      font-size: 0.6875rem;
      font-weight: 600;
      fill: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .legend-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      flex-grow: 1;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      padding: 0.5rem;
      border-radius: var(--radius-sm);
      background: transparent;
      border: 1px solid transparent;
      transition: background-color var(--transition-fast), border-color var(--transition-fast);
      cursor: pointer;
    }

    .legend-item:hover, .legend-item.active {
      background-color: var(--bg-tertiary);
      border-color: var(--border-color);
    }

    .legend-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .legend-details {
      display: flex;
      justify-content: space-between;
      width: 100%;
      font-size: 0.8125rem;
    }

    .legend-name {
      color: var(--text-secondary);
      font-weight: 500;
    }

    .legend-val {
      color: var(--text-primary);
      font-weight: 700;
    }

    @media (max-width: 480px) {
      .chart-content {
        flex-direction: column;
        gap: 1rem;
      }
      .doughnut-container {
        height: auto;
      }
    }
  `]
})
export class DoughnutChart {
  readonly hoveredSegment = signal<string | null>(null);

  readonly circumference = 2 * Math.PI * 40; // 2 * pi * r = 251.327

  // Channels Segments Setup
  readonly segments = signal<ChannelSegment[]>([
    { name: 'Organic Search', value: 450, percentage: 42, color: 'var(--primary)', glow: 'rgba(99, 102, 241, 0.4)' },
    { name: 'Paid Campaigns', value: 280, percentage: 26, color: 'var(--secondary)', glow: 'rgba(168, 85, 247, 0.4)' },
    { name: 'Social Platforms', value: 190, percentage: 18, color: 'var(--success)', glow: 'rgba(16, 185, 129, 0.4)' },
    { name: 'Direct Traffic', value: 150, percentage: 14, color: 'var(--warning)', glow: 'rgba(245, 158, 11, 0.4)' }
  ]);

  // Compute angles and stroke metrics
  readonly calculatedSegments = computed(() => {
    let cumulativePercent = 0;
    
    return this.segments().map(seg => {
      // Rotation angle based on previous segments' total coverage (-90 offset to start from the top vertical axis)
      const rotation = -90 + (cumulativePercent / 100) * 360;
      
      // Calculate stroke dashoffset
      const strokeOffset = this.circumference - (seg.percentage / 100) * this.circumference;
      
      // Accumulate
      cumulativePercent += seg.percentage;
      
      return {
        ...seg,
        rotation,
        strokeOffset
      };
    });
  });

  // Highlight center label display values
  readonly activeLabel = computed(() => {
    const active = this.hoveredSegment();
    if (!active) return 'Total In';
    return active;
  });

  readonly activePercent = computed(() => {
    const active = this.hoveredSegment();
    if (!active) return '100';
    const match = this.segments().find(s => s.name === active);
    return match ? match.percentage : '0';
  });
}
