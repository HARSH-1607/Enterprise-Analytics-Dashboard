import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry';

@Component({
  selector: 'app-notification-toast',
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of telemetry.toasts(); track toast.id) {
        <div class="toast-card" [ngClass]="'toast-' + toast.type" (click)="dismiss(toast.id)">
          <div class="toast-accent-line"></div>
          <div class="toast-icon">
            @switch (toast.type) {
              @case ('success') {
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              @case ('warning') {
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              }
              @case ('danger') {
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              }
              @default {
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
            }
          </div>
          <div class="toast-content">
            <h4 class="toast-title">{{ toast.title }}</h4>
            <p class="toast-message">{{ toast.message }}</p>
          </div>
          <button class="toast-close" (click)="$event.stopPropagation(); dismiss(toast.id)">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 1.5rem;
      right: 1.5rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      max-width: 380px;
      width: calc(100vw - 3rem);
      pointer-events: none;
    }

    .toast-card {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: 0.875rem;
      background: var(--bg-secondary);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 1rem;
      box-shadow: var(--shadow-lg);
      position: relative;
      overflow: hidden;
      animation: slideInRight var(--transition-normal) cubic-bezier(0.16, 1, 0.3, 1) forwards;
      cursor: pointer;
      transition: transform var(--transition-fast), border-color var(--transition-fast);
    }

    .toast-card:hover {
      transform: translateY(-2px);
      border-color: var(--border-hover);
    }

    .toast-accent-line {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
    }

    .toast-icon {
      flex-shrink: 0;
      margin-top: 0.125rem;
    }

    .toast-content {
      flex-grow: 1;
      padding-right: 0.5rem;
    }

    .toast-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.25rem;
    }

    .toast-message {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      line-height: 1.4;
    }

    .toast-close {
      flex-shrink: 0;
      color: var(--text-muted);
      padding: 0.25rem;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color var(--transition-fast), color var(--transition-fast);
    }

    .toast-close:hover {
      background-color: var(--border-color);
      color: var(--text-primary);
    }

    /* Type Accent Colors */
    .toast-success .toast-accent-line { background-color: var(--success); }
    .toast-success .toast-icon { color: var(--success); }
    
    .toast-warning .toast-accent-line { background-color: var(--warning); }
    .toast-warning .toast-icon { color: var(--warning); }
    
    .toast-danger .toast-accent-line { background-color: var(--danger); }
    .toast-danger .toast-icon { color: var(--danger); }
    
    .toast-info .toast-accent-line { background-color: var(--info); }
    .toast-info .toast-icon { color: var(--info); }
  `]
})
export class NotificationToast {
  protected readonly telemetry = inject(TelemetryService);

  dismiss(id: string) {
    this.telemetry.removeToast(id);
  }
}
