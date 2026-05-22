import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService, AuditLog } from '../../services/telemetry';

@Component({
  selector: 'app-team-logs',
  imports: [CommonModule],
  template: `
    <div class="page-wrapper">
      <div class="logs-header-panel glass-card glow-card-indigo">
        <h1 class="page-title">Enterprise Audit Vault</h1>
        <p class="page-desc">Cryptographically signed logs recording system modifications, billing triggers, and team privileges.</p>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="toolbar-panel glass-card glow-card-violet">
        <div class="search-box">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" class="search-icon">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search by operator email, role, activity or log ID..." 
            class="search-input"
            [value]="searchTerm()"
            (input)="onSearchInput($event)"
          />
        </div>

        <div class="filter-controls">
          <div class="select-wrapper">
            <select class="filter-select" (change)="onCategoryChange($event)">
              <option value="All">All Categories</option>
              <option value="System">System</option>
              <option value="Security">Security</option>
              <option value="Billing">Billing</option>
              <option value="Team">Team</option>
            </select>
          </div>
          
          <div class="select-wrapper">
            <select class="filter-select" (change)="onStatusChange($event)">
              <option value="All">All Statuses</option>
              <option value="Success">Success</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Full Audit Table Card -->
      <div class="glass-card table-card glow-card-indigo">
        <div class="table-scroll-wrapper">
          <table class="audit-table">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Operator Profile</th>
                <th>Action Description</th>
                <th>Category</th>
                <th>Execution</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              @for (log of paginatedLogs(); track log.id) {
                <tr class="audit-row">
                  <td class="id-cell"><code>{{ log.id }}</code></td>
                  <td>
                    <div class="profile-container">
                      <img [src]="log.avatar" class="profile-avatar" alt="Avatar" />
                      <div class="profile-details">
                        <span class="profile-name">{{ log.user }}</span>
                        <span class="profile-email">{{ log.email }}</span>
                      </div>
                    </div>
                  </td>
                  <td class="action-details">{{ log.action }}</td>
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
                  <td class="timestamp-details">{{ formatFullDateTime(log.timestamp) }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="empty-table-state">
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="48" height="48" class="empty-icon">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <h3>No Audit Log Matches Found</h3>
                    <p>Adjust your text search or category filters and try again.</p>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Table Footer and Pagination Controls -->
        @if (totalRecords() > 0) {
          <div class="table-pagination-footer">
            <span class="footer-summary">
              Showing <strong class="text-primary">{{ itemRangeStart() }} - {{ itemRangeEnd() }}</strong> of <strong>{{ totalRecords() }}</strong> audit operations
            </span>

            <div class="pagination-buttons">
              <button 
                class="pag-btn" 
                [disabled]="currentPage() === 1" 
                (click)="prevPage()"
                aria-label="Previous Page"
              >
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <span class="page-indicator">Page {{ currentPage() }} / {{ maxPages() }}</span>

              <button 
                class="pag-btn" 
                [disabled]="currentPage() === maxPages()" 
                (click)="nextPage()"
                aria-label="Next Page"
              >
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="16" height="16">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .logs-header-panel {
      padding: 1.5rem 2rem;
      border: 1px solid rgba(99, 102, 241, 0.12);
    }

    .page-title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }

    .page-desc {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin-top: 0.25rem;
    }

    .toolbar-panel {
      display: flex;
      gap: 1.5rem;
      padding: 1rem 1.5rem;
      align-items: center;
      justify-content: space-between;
    }

    .search-box {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      padding: 0.5rem 1rem;
      border-radius: var(--radius-sm);
      max-width: 550px;
      transition: border-color var(--transition-fast);
    }

    .search-box:focus-within {
      border-color: var(--primary);
    }

    .search-icon {
      color: var(--text-muted);
      width: 16px;
      height: 16px;
    }

    .search-input {
      background: transparent;
      border: none;
      color: var(--text-primary);
      font-size: 0.8125rem;
      width: 100%;
    }

    .search-input::placeholder {
      color: var(--text-muted);
    }

    .filter-controls {
      display: flex;
      gap: 1rem;
    }

    .select-wrapper {
      position: relative;
    }

    .filter-select {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
      padding: 0.5rem 1.5rem 0.5rem 1rem;
      border-radius: var(--radius-sm);
      font-size: 0.8125rem;
      cursor: pointer;
      appearance: none;
      -webkit-appearance: none;
      min-width: 150px;
    }

    .select-wrapper::after {
      content: '';
      position: absolute;
      right: 0.75rem;
      top: 50%;
      transform: translateY(-50%);
      border: 4px solid transparent;
      border-top-color: var(--text-muted);
      pointer-events: none;
    }

    /* Table Styles */
    .table-card {
      padding: 0;
      overflow: hidden;
    }

    .table-scroll-wrapper {
      overflow-x: auto;
    }

    .audit-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.8125rem;
    }

    .audit-table th {
      padding: 0.875rem 1.25rem;
      background: rgba(255, 255, 255, 0.01);
      color: var(--text-muted);
      font-weight: 700;
      border-bottom: 1px solid var(--border-color);
      text-transform: uppercase;
      font-size: 0.6875rem;
      letter-spacing: 0.05em;
    }

    .audit-table td {
      padding: 0.85rem 1.25rem;
      border-bottom: 1px solid var(--border-color);
      vertical-align: middle;
    }

    .audit-row {
      transition: background-color var(--transition-fast);
    }

    .audit-row:hover {
      background-color: rgba(255, 255, 255, 0.015);
    }

    .id-cell code {
      background: var(--bg-tertiary);
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.75rem;
      color: var(--secondary);
      border: 1px solid var(--border-color);
      font-weight: 600;
    }

    .profile-container {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .profile-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid var(--border-color);
    }

    .profile-details {
      display: flex;
      flex-direction: column;
    }

    .profile-name {
      font-weight: 600;
      color: var(--text-primary);
    }

    .profile-email {
      font-size: 0.6875rem;
      color: var(--text-muted);
    }

    .action-details {
      color: var(--text-secondary);
      font-weight: 500;
      max-width: 350px;
    }

    .timestamp-details {
      color: var(--text-muted);
      font-weight: 500;
      white-space: nowrap;
    }

    .empty-table-state {
      text-align: center;
      padding: 4rem 2rem !important;
      color: var(--text-muted);
    }

    .empty-icon {
      color: var(--text-muted);
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .empty-table-state h3 {
      font-size: 1.125rem;
      color: var(--text-primary);
      margin-bottom: 0.5rem;
    }

    .empty-table-state p {
      font-size: 0.8125rem;
    }

    /* Footer Pagination */
    .table-pagination-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      background: rgba(255, 255, 255, 0.005);
      border-top: 1px solid var(--border-color);
    }

    .footer-summary {
      font-size: 0.75rem;
      color: var(--text-muted);
    }

    .text-primary {
      color: var(--primary);
    }

    .pagination-buttons {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .pag-btn {
      color: var(--text-primary);
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      width: 28px;
      height: 28px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color var(--transition-fast), color var(--transition-fast), opacity var(--transition-fast);
    }

    .pag-btn:hover:not(:disabled) {
      background-color: var(--border-hover);
    }

    .pag-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }

    .page-indicator {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
    }

    @media (max-width: 768px) {
      .toolbar-panel {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }
      .search-box {
        max-width: 100%;
      }
      .filter-controls {
        justify-content: space-between;
      }
      .filter-select {
        flex: 1;
        min-width: unset;
      }
      .table-pagination-footer {
        flex-direction: column;
        gap: 1rem;
      }
    }
  `]
})
export class TeamLogs {
  protected readonly telemetry = inject(TelemetryService);

  readonly searchTerm = signal('');
  readonly selectedCategory = signal('All');
  readonly selectedStatus = signal('All');
  
  // Pagination
  readonly currentPage = signal(1);
  readonly pageSize = 8;

  // Filter logs reactively based on multiple signals
  readonly filteredLogs = computed(() => {
    const list = this.telemetry.auditLogs();
    const query = this.searchTerm().trim().toLowerCase();
    const cat = this.selectedCategory();
    const status = this.selectedStatus();

    return list.filter(log => {
      // 1. Text Query search matching
      const matchesQuery = query === '' ||
        log.id.toLowerCase().includes(query) ||
        log.user.toLowerCase().includes(query) ||
        log.email.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.role.toLowerCase().includes(query);

      // 2. Category matching
      const matchesCategory = cat === 'All' || log.category === cat;

      // 3. Status matching
      const matchesStatus = status === 'All' || log.status === status;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  });

  // Calculate items pagination bounds
  readonly totalRecords = computed(() => this.filteredLogs().length);

  readonly maxPages = computed(() => {
    const total = this.totalRecords();
    return Math.max(1, Math.ceil(total / this.pageSize));
  });

  readonly paginatedLogs = computed(() => {
    const list = this.filteredLogs();
    const page = this.currentPage();
    const start = (page - 1) * this.pageSize;
    const end = start + this.pageSize;
    return list.slice(start, end);
  });

  readonly itemRangeStart = computed(() => {
    if (this.totalRecords() === 0) return 0;
    return (this.currentPage() - 1) * this.pageSize + 1;
  });

  readonly itemRangeEnd = computed(() => {
    const end = this.currentPage() * this.pageSize;
    const total = this.totalRecords();
    return Math.min(end, total);
  });

  // Trigger search update
  onSearchInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
    this.currentPage.set(1); // reset to page 1
  }

  onCategoryChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.selectedCategory.set(select.value);
    this.currentPage.set(1);
  }

  onStatusChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.selectedStatus.set(select.value);
    this.currentPage.set(1);
  }

  // Page Controls
  prevPage() {
    this.currentPage.update(p => Math.max(1, p - 1));
  }

  nextPage() {
    this.currentPage.update(p => Math.min(this.maxPages(), p + 1));
  }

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

  formatFullDateTime(date: Date): string {
    return date.toLocaleDateString([], { month: 'short', day: '2-digit' }) + ' ' + 
           date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}
