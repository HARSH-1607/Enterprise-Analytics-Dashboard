import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TelemetryService } from './services/telemetry';
import { NotificationToast } from './components/notification-toast/notification-toast';

@Component({
  selector: 'app-root',
  imports: [
    CommonModule, 
    RouterOutlet, 
    RouterLink, 
    RouterLinkActive,
    NotificationToast
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly telemetry = inject(TelemetryService);
  
  // Navigation sidebar responsive drawer states
  readonly isSidebarCollapsed = signal(false);
  readonly isMobileSidebarOpen = signal(false);

  // Notification header preview drawer states
  readonly isNotificationOpen = signal(false);

  toggleSidebar() {
    this.isSidebarCollapsed.update(c => !c);
  }

  toggleMobileSidebar() {
    this.isMobileSidebarOpen.update(o => !o);
  }

  closeMobileSidebar() {
    this.isMobileSidebarOpen.set(false);
  }

  toggleNotifications() {
    this.isNotificationOpen.update(o => !o);
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  getCategoryIcon(cat: string): string {
    switch (cat) {
      case 'Security': return '🛡️';
      case 'Billing': return '💳';
      case 'Team': return '👥';
      default: return '⚙️';
    }
  }
}
