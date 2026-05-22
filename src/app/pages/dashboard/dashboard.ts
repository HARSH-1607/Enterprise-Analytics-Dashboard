import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TelemetryService } from '../../services/telemetry';
import { KpiCard } from '../../components/kpi-card/kpi-card';
import { LineChart } from '../../components/line-chart/line-chart';
import { DoughnutChart } from '../../components/doughnut-chart/doughnut-chart';
import { ServerHealth } from '../../components/server-health/server-health';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule, 
    RouterLink,
    KpiCard, 
    LineChart, 
    DoughnutChart, 
    ServerHealth
  ],
  template: `
    <div class="page-wrapper">
      <!-- Welcome Executive Header Banner -->
      <div class="dashboard-header-banner glass-card glow-card-indigo">
        <div class="banner-glow-circle"></div>
        <div class="banner-content">
          <div class="header-text">
            <h1 class="welcome-title">Executive Summary</h1>
            <p class="welcome-desc">Welcome back, Administrator. Active telemetry channels are performing optimally.</p>
          </div>
          <div class="live-clock">
            <span class="pulse-glow-indicator"></span>
            <span class="live-tag">LIVE MONITORED</span>
          </div>
        </div>
      </div>

      <!-- Executive KPI Cards Grid -->
      <div class="grid-cols-4">
        <app-kpi-card 
          title="Total Gross Revenue" 
          [value]="telemetry.totalRevenue()"
          [trend]="12.4"
          [sparkline]="telemetry.revenueSparkline()"
          [isCurrency]="true"
          glowType="indigo"
          description="Live billing streams (+12.4% MoM)"
        />
        <app-kpi-card 
          title="Active Telemetry Nodes" 
          [value]="telemetry.activeUsers()"
          [trend]="8.1"
          [sparkline]="telemetry.usersSparkline()"
          glowType="violet"
          description="Active client devices (+8.1% vs prev)"
        />
        <app-kpi-card 
          title="Telemetry Conv Rate" 
          [value]="telemetry.conversionRate()"
          [trend]="-0.2"
          [sparkline]="[3.5, 3.48, 3.46, 3.47, 3.44, 3.45, 3.41, 3.42, 3.42, 3.42]"
          glowType="violet"
          description="Avg conversion rate (-0.2% change)"
        />
        <app-kpi-card 
          title="Data Packet Retention" 
          [value]="telemetry.retentionRate()"
          [trend]="1.1"
          [sparkline]="[97.8, 97.9, 98.0, 97.9, 98.1, 98.0, 98.2, 98.1, 98.2, 98.2]"
          glowType="indigo"
          description="Packet delivery SLA target 98.0%"
        />
      </div>

      <!-- Visual Analytics Grid (Line, Doughnut, System Health) -->
      <div class="grid-cols-3">
        <div class="grid-span-2">
          <app-line-chart />
        </div>
        <app-server-health />
      </div>

      <div class="grid-cols-3">
        <app-doughnut-chart />

        <!-- Recent Audit Log Feed Preview (Glass Card) -->
        <div class="glass-card grid-span-2 logs-preview-card glow-card-indigo">
          <div class="preview-header">
            <div>
              <h3 class="preview-title">Recent Audit Operations</h3>
              <p class="preview-subtitle">Quick look at ongoing security events</p>
            </div>
            <a routerLink="/logs" class="view-all-link">
              <span>View Full Records</span>
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>

          <div class="preview-table-wrapper">
            <table class="preview-table">
              <thead>
                <tr>
                  <th>Operator</th>
                  <th>Action</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                @for (log of recentLogs(); track log.id) {
                  <tr class="preview-row">
                    <td>
                      <div class="operator-profile">
                        <img [src]="log.avatar" class="operator-avatar" alt="Avatar" />
                        <div class="operator-info">
                          <span class="operator-name">{{ log.user }}</span>
                          <span class="operator-role">{{ log.role }}</span>
                        </div>
                      </div>
                    </td>
                    <td class="action-cell" [title]="log.action">{{ log.action }}</td>
                    <td>
                      <span class="badge" [ngClass]="getCategoryClass(log.category)">
                        {{ log.category }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [ngClass]="getStatusClass(log.status)">
                        {{ log.status }}
                      </span>
                    </td>
                    <td class="time-cell">{{ formatTime(log.timestamp) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-header-banner {
      height: 110px;
      padding: 1.5rem 2rem;
      display: flex;
      align-items: center;
      position: relative;
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.04) 100%), var(--glass-bg);
      overflow: hidden;
      border: 1px solid rgba(99, 102, 241, 0.12);
    }

    .banner-glow-circle {
      position: absolute;
      left: -50px;
      top: -50px;
      width: 250px;
      height: 250px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 60%);
      pointer-events: none;
    }

    .banner-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: 100%;
      position: relative;
      z-index: 2;
    }

    .welcome-title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }

    .welcome-desc {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin-top: 0.25rem;
    }

    .live-clock {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      padding: 0.5rem 1rem;
      border-radius: 8px;
      box-shadow: var(--shadow-sm);
    }

    .live-tag {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--text-primary);
    }

    /* Logs Preview Component Styles */
    .logs-preview-card {
      display: flex;
      flex-direction: column;
      height: 330px;
      padding: 1.5rem;
      justify-content: space-between;
    }

    .preview-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .preview-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .preview-subtitle {
      font-size: 0.75rem;
      color: var(--text-muted);
      margin-top: 0.125rem;
    }

    .view-all-link {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--primary);
      transition: color var(--transition-fast);
    }

    .view-all-link:hover {
      color: var(--primary-hover);
    }

    .preview-table-wrapper {
      flex: 1;
      overflow-y: auto;
      margin-top: 0.25rem;
    }

    .preview-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.75rem;
    }

    .preview-table th {
      padding: 0.5rem 0.75rem;
      color: var(--text-muted);
      font-weight: 600;
      border-bottom: 1px solid var(--border-color);
      text-transform: uppercase;
      font-size: 0.6875rem;
      letter-spacing: 0.05em;
    }

    .preview-table td {
      padding: 0.65rem 0.75rem;
      border-bottom: 1px solid var(--border-color);
      vertical-align: middle;
    }

    .preview-row {
      transition: background-color var(--transition-fast);
    }

    .preview-row:hover {
      background-color: rgba(255, 255, 255, 0.02);
    }

    .operator-profile {
      display: flex;
      align-items: center;
      gap: 0.625rem;
    }

    .operator-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid var(--border-color);
    }

    .operator-info {
      display: flex;
      flex-direction: column;
    }

    .operator-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .operator-role {
      font-size: 0.625rem;
      color: var(--text-muted);
    }

    .action-cell {
      max-width: 220px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-weight: 500;
      color: var(--text-secondary);
    }

    .time-cell {
      color: var(--text-muted);
      font-weight: 500;
    }

    @media (max-width: 768px) {
      .dashboard-header-banner {
        height: auto;
        padding: 1.25rem;
      }
      .banner-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }
      .live-clock {
        align-self: flex-start;
      }
    }
  `]
})
export class Dashboard {
  protected readonly telemetry = inject(TelemetryService);

  // Compute top 3 recent logs
  readonly recentLogs = computed(() => {
    return this.telemetry.auditLogs().slice(0, 3);
  });

  getCategoryClass(cat: string): string {
    switch (cat) {
      case 'Security': return 'badge-danger';
      case 'Billing': return 'badge-success';
      case 'Team': return 'badge-info';
      default: return 'badge-warning';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Success': return 'badge-success';
      case 'Failed': return 'badge-danger';
      default: return 'badge-warning';
    }
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}
