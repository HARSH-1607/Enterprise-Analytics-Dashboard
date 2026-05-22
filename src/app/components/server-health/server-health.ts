import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry';

@Component({
  selector: 'app-server-health',
  imports: [CommonModule],
  template: `
    <div class="glass-card server-health-container glow-card-indigo">
      <div class="chart-header">
        <div>
          <h3 class="chart-title">System Performance</h3>
          <span class="chart-subtitle">Real-time infrastructure health</span>
        </div>
      </div>

      <div class="health-grid">
        <!-- CPU Radial Gauge -->
        <div class="gauge-card">
          <span class="gauge-label">CPU LOAD</span>
          <div class="gauge-wrapper">
            <svg viewBox="0 0 100 100" class="gauge-svg">
              <!-- Background Ring -->
              <circle cx="50" cy="50" r="38" fill="none" stroke="var(--bg-tertiary)" stroke-width="8" />
              <!-- Animated Active Progress Ring -->
              <circle 
                cx="50" 
                cy="50" 
                r="38" 
                fill="none" 
                [attr.stroke]="cpuColor()" 
                stroke-width="8" 
                [attr.stroke-dasharray]="circumference"
                [attr.stroke-dashoffset]="cpuOffset()"
                stroke-linecap="round"
                transform="rotate(-90 50 50)"
                class="gauge-ring"
              />
            </svg>
            <div class="gauge-value-overlay">
              <span class="gauge-value">{{ telemetry.cpuLoad() }}%</span>
              <span class="gauge-status" [ngStyle]="{'color': cpuColor()}">{{ cpuStatus() }}</span>
            </div>
          </div>
        </div>

        <!-- Memory Radial Gauge -->
        <div class="gauge-card">
          <span class="gauge-label">MEMORY USAGE</span>
          <div class="gauge-wrapper">
            <svg viewBox="0 0 100 100" class="gauge-svg">
              <!-- Background Ring -->
              <circle cx="50" cy="50" r="38" fill="none" stroke="var(--bg-tertiary)" stroke-width="8" />
              <!-- Animated Active Progress Ring -->
              <circle 
                cx="50" 
                cy="50" 
                r="38" 
                fill="none" 
                [attr.stroke]="memoryColor()" 
                stroke-width="8" 
                [attr.stroke-dasharray]="circumference"
                [attr.stroke-dashoffset]="memoryOffset()"
                stroke-linecap="round"
                transform="rotate(-90 50 50)"
                class="gauge-ring"
              />
            </svg>
            <div class="gauge-value-overlay">
              <span class="gauge-value">{{ telemetry.memoryUsage() }}%</span>
              <span class="gauge-status" [ngStyle]="{'color': memoryColor()}">{{ memoryStatus() }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Latency Monitor Panel -->
      <div class="latency-panel">
        <h4 class="latency-title">API Response (Regional Edge Nodes)</h4>
        
        <div class="latency-list">
          <!-- US-East -->
          <div class="latency-row">
            <div class="region-info">
              <span class="pulse-bulb" [ngClass]="getLatencyClass(telemetry.serverLatencies().usEast)"></span>
              <span class="region-name">us-east-1 (N. Virginia)</span>
            </div>
            <span class="latency-num">{{ telemetry.serverLatencies().usEast }} ms</span>
          </div>

          <!-- EU-West -->
          <div class="latency-row">
            <div class="region-info">
              <span class="pulse-bulb" [ngClass]="getLatencyClass(telemetry.serverLatencies().euWest)"></span>
              <span class="region-name">eu-west-1 (Ireland)</span>
            </div>
            <span class="latency-num">{{ telemetry.serverLatencies().euWest }} ms</span>
          </div>

          <!-- AP-South -->
          <div class="latency-row">
            <div class="region-info">
              <span class="pulse-bulb" [ngClass]="getLatencyClass(telemetry.serverLatencies().apSouth)"></span>
              <span class="region-name">ap-south-1 (Mumbai)</span>
            </div>
            <span class="latency-num">{{ telemetry.serverLatencies().apSouth }} ms</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .server-health-container {
      display: flex;
      flex-direction: column;
      height: 330px;
      padding: 1.5rem;
      justify-content: space-between;
    }

    .chart-header {
      margin-bottom: 0.5rem;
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

    .health-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-top: 0.25rem;
    }

    .gauge-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }

    .gauge-label {
      font-size: 0.6875rem;
      font-weight: 700;
      color: var(--text-muted);
      letter-spacing: 0.05em;
    }

    .gauge-wrapper {
      position: relative;
      width: 90px;
      height: 90px;
    }

    .gauge-svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    .gauge-ring {
      transition: stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1), stroke var(--transition-normal);
    }

    .gauge-value-overlay {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    .gauge-value {
      font-size: 1.125rem;
      font-weight: 800;
      color: var(--text-primary);
      line-height: 1;
    }

    .gauge-status {
      font-size: 0.625rem;
      font-weight: 700;
      text-transform: uppercase;
      margin-top: 0.125rem;
    }

    .latency-panel {
      border-top: 1px solid var(--border-color);
      padding-top: 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .latency-title {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-muted);
    }

    .latency-list {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .latency-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.75rem;
    }

    .region-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .pulse-bulb {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      display: inline-block;
    }

    .bulb-success {
      background-color: var(--success);
      box-shadow: 0 0 8px var(--success);
    }

    .bulb-warning {
      background-color: var(--warning);
      box-shadow: 0 0 8px var(--warning);
    }

    .bulb-danger {
      background-color: var(--danger);
      box-shadow: 0 0 8px var(--danger);
    }

    .region-name {
      color: var(--text-secondary);
      font-weight: 500;
    }

    .latency-num {
      font-weight: 700;
      color: var(--text-primary);
    }
  `]
})
export class ServerHealth {
  protected readonly telemetry = inject(TelemetryService);

  readonly circumference = 2 * Math.PI * 38; // 2 * pi * 38 = 238.761

  // Dynamic calculations for CPU gauge
  readonly cpuOffset = computed(() => {
    const load = this.telemetry.cpuLoad();
    return this.circumference - (load / 100) * this.circumference;
  });

  readonly cpuColor = computed(() => {
    const load = this.telemetry.cpuLoad();
    if (load > 85) return 'var(--danger)';
    if (load > 60) return 'var(--warning)';
    return 'var(--success)';
  });

  readonly cpuStatus = computed(() => {
    const load = this.telemetry.cpuLoad();
    if (load > 85) return 'CRITICAL';
    if (load > 60) return 'HEAVY';
    return 'OPTIMAL';
  });

  // Dynamic calculations for Memory gauge
  readonly memoryOffset = computed(() => {
    const usage = this.telemetry.memoryUsage();
    return this.circumference - (usage / 100) * this.circumference;
  });

  readonly memoryColor = computed(() => {
    const usage = this.telemetry.memoryUsage();
    if (usage > 85) return 'var(--danger)';
    if (usage > 70) return 'var(--warning)';
    return 'var(--primary)';
  });

  readonly memoryStatus = computed(() => {
    const usage = this.telemetry.memoryUsage();
    if (usage > 85) return 'LOW';
    if (usage > 70) return 'WARN';
    return 'HEALTHY';
  });

  getLatencyClass(ms: number): string {
    if (ms > 120) return 'bulb-danger';
    if (ms > 70) return 'bulb-warning';
    return 'bulb-success';
  }
}
