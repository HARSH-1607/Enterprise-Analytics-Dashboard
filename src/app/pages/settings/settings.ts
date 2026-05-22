import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TelemetryService } from '../../services/telemetry';

@Component({
  selector: 'app-settings',
  imports: [CommonModule],
  template: `
    <div class="page-wrapper">
      <div class="settings-header glass-card glow-card-indigo">
        <h1 class="page-title">Infrastructure Config</h1>
        <p class="page-desc">Modify dashboard preferences, visual layouts, data telemetry options, and system profiles.</p>
      </div>

      <div class="grid-cols-2">
        <!-- Visual Preferences Card -->
        <div class="glass-card glow-card-violet options-card">
          <div class="section-title-wrapper">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" class="sec-icon color-violet">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
            </svg>
            <h3 class="section-title">Visual Customization</h3>
          </div>
          
          <div class="option-row">
            <div class="option-info">
              <span class="option-name">Global Visual Theme</span>
              <p class="option-desc">Toggle the primary canvas background color of this dashboard.</p>
            </div>
            <div class="theme-switcher-pill">
              <button 
                class="theme-btn" 
                [class.active]="activeTheme() === 'dark'"
                (click)="setTheme('dark')"
              >
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
                <span>Dark</span>
              </button>
              <button 
                class="theme-btn" 
                [class.active]="activeTheme() === 'light'"
                (click)="setTheme('light')"
              >
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="14" height="14">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                </svg>
                <span>Light</span>
              </button>
            </div>
          </div>

          <div class="option-row">
            <div class="option-info">
              <span class="option-name">Reduce Interface Motion</span>
              <p class="option-desc">Disable canvas transitions and line chart visual draws.</p>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" [checked]="reduceMotion()" (change)="reduceMotion.set(!reduceMotion())" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="option-row">
            <div class="option-info">
              <span class="option-name">Glassmorphic Blur Intensity</span>
              <p class="option-desc">Set background card filter blur radius in pixels.</p>
            </div>
            <div class="range-wrapper">
              <input type="range" min="0" max="32" value="16" class="custom-range" />
            </div>
          </div>
        </div>

        <!-- Telemetry Service Settings -->
        <div class="glass-card glow-card-indigo options-card">
          <div class="section-title-wrapper">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" class="sec-icon color-indigo">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <h3 class="section-title">Telemetry Parameters</h3>
          </div>

          <div class="option-row">
            <div class="option-info">
              <span class="option-name">Simulation Telemetry Interval</span>
              <p class="option-desc">Auto-ticks dynamic CPU levels and alerts every 3.5 seconds.</p>
            </div>
            <span class="setting-badge">3.5s Active</span>
          </div>

          <div class="option-row">
            <div class="option-info">
              <span class="option-name">Live Banner Toast Alerts</span>
              <p class="option-desc">Show dynamic notifications when system load changes.</p>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" checked />
              <span class="slider"></span>
            </label>
          </div>

          <div class="option-row">
            <div class="option-info">
              <span class="option-name">Critical CPU Spike Alerts</span>
              <p class="option-desc">Warn the administrator immediately if load exceeds 85%.</p>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" checked />
              <span class="slider"></span>
            </label>
          </div>

          <div class="option-row">
            <div class="option-info">
              <span class="option-name">Simulate Anomaly Security Events</span>
              <p class="option-desc">Triggers random SSH firewall blocks inside logs periodically.</p>
            </div>
            <button class="trigger-toast-btn" (click)="triggerInstantToast()">
              Trigger Mock Event
            </button>
          </div>
        </div>

        <!-- Administrator Profile Panel -->
        <div class="glass-card glow-card-indigo options-card grid-span-2">
          <div class="section-title-wrapper">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" class="sec-icon color-indigo">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <h3 class="section-title">Security Principal Profile</h3>
          </div>

          <div class="profile-settings-form">
            <div class="profile-avatar-sec">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" class="form-avatar" alt="Admin avatar" />
              <div>
                <button class="form-avatar-btn">Replace Key Photo</button>
                <p class="form-avatar-desc">PNG or JPEG up to 1MB. Scoped to workspace.</p>
              </div>
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Principal Operator Name</label>
                <input type="text" value="Harsh" class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">System Gateway Email</label>
                <input type="email" value="harshgautam1607&#64;gmai.com" class="form-input" />
              </div>

              <div class="form-group">
                <label class="form-label">Role Privilege Allocation</label>
                <input type="text" value="Super Admin (Full Root)" class="form-input" disabled />
              </div>

              <div class="form-group">
                <label class="form-label">MFA Security Encryption Token</label>
                <input type="text" value="SHA-256 (••••••••••••••••••••)" class="form-input" disabled />
              </div>
            </div>

            <div class="form-footer">
              <button class="save-settings-btn" (click)="saveProfile()">
                Commit Configuration
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-header {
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

    .options-card {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      padding: 1.5rem;
    }

    .section-title-wrapper {
      display: flex;
      align-items: center;
      gap: 0.625rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.75rem;
      margin-bottom: 0.25rem;
    }

    .sec-icon {
      flex-shrink: 0;
    }

    .color-indigo { color: var(--primary); }
    .color-violet { color: var(--secondary); }

    .section-title {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .option-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.02);
    }

    .option-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .option-info {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .option-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .option-desc {
      font-size: 0.75rem;
      color: var(--text-muted);
      line-height: 1.35;
    }

    /* Theme Switcher Pill */
    .theme-switcher-pill {
      display: flex;
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      padding: 2px;
      border-radius: var(--radius-sm);
    }

    .theme-btn {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      transition: background-color var(--transition-fast), color var(--transition-fast);
    }

    .theme-btn.active {
      background: var(--bg-secondary);
      color: var(--text-primary);
      box-shadow: var(--shadow-sm);
    }

    /* Range slider customization */
    .range-wrapper {
      width: 140px;
    }

    .custom-range {
      width: 100%;
      height: 4px;
      background: var(--bg-tertiary);
      border-radius: 2px;
      outline: none;
      appearance: none;
      -webkit-appearance: none;
    }

    .custom-range::-webkit-slider-thumb {
      appearance: none;
      -webkit-appearance: none;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--primary);
      cursor: pointer;
      box-shadow: 0 0 6px var(--primary);
    }

    /* Setting badge */
    .setting-badge {
      background: rgba(99, 102, 241, 0.08);
      color: var(--primary);
      border: 1px solid rgba(99, 102, 241, 0.15);
      padding: 0.3rem 0.65rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 700;
    }

    /* Trigger event btn */
    .trigger-toast-btn {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.4rem 0.85rem;
      border-radius: var(--radius-sm);
      transition: background-color var(--transition-fast), border-color var(--transition-fast);
    }

    .trigger-toast-btn:hover {
      background: var(--border-color);
      border-color: var(--border-hover);
    }

    /* Toggle switch CSS */
    .toggle-switch {
      position: relative;
      display: inline-block;
      width: 42px;
      height: 22px;
      flex-shrink: 0;
    }

    .toggle-switch input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      transition: .3s;
      border-radius: 34px;
    }

    .slider:before {
      position: absolute;
      content: "";
      height: 14px;
      width: 14px;
      left: 3px;
      bottom: 3px;
      background-color: var(--text-muted);
      transition: .3s;
      border-radius: 50%;
    }

    input:checked + .slider {
      background-color: var(--success-glow);
      border-color: rgba(16, 185, 129, 0.3);
    }

    input:checked + .slider:before {
      transform: translateX(20px);
      background-color: var(--success);
    }

    /* Profile form styling */
    .profile-settings-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      margin-top: 0.5rem;
    }

    .profile-avatar-sec {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }

    .form-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid var(--primary);
      box-shadow: var(--shadow-glow);
    }

    .form-avatar-btn {
      background: var(--primary);
      color: #fff;
      font-size: 0.8125rem;
      font-weight: 600;
      padding: 0.45rem 1rem;
      border-radius: var(--radius-sm);
      transition: background-color var(--transition-fast);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.2);
    }

    .form-avatar-btn:hover {
      background: var(--primary-hover);
    }

    .form-avatar-desc {
      font-size: 0.6875rem;
      color: var(--text-muted);
      margin-top: 0.35rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .form-label {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .form-input {
      background: var(--bg-tertiary);
      border: 1px solid var(--border-color);
      color: var(--text-primary);
      padding: 0.55rem 0.875rem;
      border-radius: var(--radius-sm);
      font-size: 0.8125rem;
      transition: border-color var(--transition-fast);
    }

    .form-input:focus {
      border-color: var(--primary);
    }

    .form-input:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .form-footer {
      display: flex;
      justify-content: flex-end;
      border-top: 1px solid var(--border-color);
      padding-top: 1rem;
    }

    .save-settings-btn {
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      color: #fff;
      font-size: 0.8125rem;
      font-weight: 700;
      padding: 0.55rem 1.25rem;
      border-radius: var(--radius-sm);
      transition: opacity var(--transition-fast), transform var(--transition-fast);
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25);
    }

    .save-settings-btn:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }

    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class Settings {
  protected readonly telemetry = inject(TelemetryService);

  readonly activeTheme = signal<'dark' | 'light'>('dark');
  readonly reduceMotion = signal(false);

  constructor() {
    // Read current document state
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    this.activeTheme.set(currentTheme as 'dark' | 'light');
  }

  setTheme(theme: 'dark' | 'light') {
    this.activeTheme.set(theme);
    // Apply dataset attribute to HTML tag
    document.documentElement.setAttribute('data-theme', theme);
    this.telemetry.addToast('info', 'Theme Adjusted', `Dashboard successfully transitioned to ${theme} mode.`);
  }

  triggerInstantToast() {
    // Manually force a random event from the service
    // Telemetry service has this under a private method normally, but we can call addToast directly
    const types: ('success' | 'info' | 'warning' | 'danger')[] = ['success', 'info', 'warning', 'danger'];
    const type = types[Math.floor(Math.random() * types.length)];
    this.telemetry.addToast(
      type, 
      'Manual Test Operations', 
      'This simulation toast was manually requested from Infrastructure Config.'
    );
  }

  saveProfile() {
    this.telemetry.addToast(
      'success',
      'Configuration Saved',
      'Operator principal properties committed successfully to secure vault.'
    );
  }
}
