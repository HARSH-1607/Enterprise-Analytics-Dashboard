import { Injectable, signal, computed } from '@angular/core';

export interface AuditLog {
  id: string;
  user: string;
  avatar: string;
  email: string;
  role: string;
  action: string;
  category: 'Security' | 'Billing' | 'Team' | 'System';
  timestamp: Date;
  status: 'Success' | 'Pending' | 'Failed';
}

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  title: string;
  message: string;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class TelemetryService {
  // Real-time server health signals
  readonly cpuLoad = signal(42);
  readonly memoryUsage = signal(64.5);
  readonly serverLatencies = signal({
    usEast: 45,
    euWest: 82,
    apSouth: 135
  });

  // Dynamic Executive KPIs
  readonly totalRevenue = signal(148250.00);
  readonly activeUsers = signal(42892);
  readonly conversionRate = signal(3.42);
  readonly retentionRate = signal(98.2);

  // Growth Sparkline data points (simulated lists of last 10 ticks)
  readonly revenueSparkline = signal([135, 138, 140, 137, 141, 143, 142, 145, 146, 148]);
  readonly usersSparkline = signal([38, 39, 40, 40.5, 41, 41.5, 42, 42.2, 42.6, 42.8]);

  // Notifications Stream
  readonly toasts = signal<ToastMessage[]>([]);

  // Logs database
  readonly auditLogs = signal<AuditLog[]>([
    {
      id: 'LOG-8821',
      user: 'Harsh',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      email: 'harshgautam1607@gmai.com',
      role: 'Super Admin',
      action: 'Enabled multi-region DB replication',
      category: 'System',
      timestamp: new Date(Date.now() - 5 * 60000),
      status: 'Success'
    },
    {
      id: 'LOG-8820',
      user: 'Sarah Connor',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      email: 'sarah.c@corporate.io',
      role: 'Billing Lead',
      action: 'Processed annual enterprise invoice #INV-2026-902',
      category: 'Billing',
      timestamp: new Date(Date.now() - 14 * 60000),
      status: 'Success'
    },
    {
      id: 'LOG-8819',
      user: 'David Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      email: 'd.chen@corporate.io',
      role: 'DevOps Engineer',
      action: 'Failed SSH key validation from unknown IP',
      category: 'Security',
      timestamp: new Date(Date.now() - 32 * 60000),
      status: 'Failed'
    },
    {
      id: 'LOG-8818',
      user: 'Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      email: 'elena.r@corporate.io',
      role: 'Product Manager',
      action: 'Added user Liam Jenkins to marketing group',
      category: 'Team',
      timestamp: new Date(Date.now() - 48 * 60000),
      status: 'Success'
    },
    {
      id: 'LOG-8817',
      user: 'Marcus Vance',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
      email: 'marcus.v@corporate.io',
      role: 'Security Analyst',
      action: 'Updated firewall rule: block TCP port 8080',
      category: 'Security',
      timestamp: new Date(Date.now() - 72 * 60000),
      status: 'Success'
    },
    {
      id: 'LOG-8816',
      user: 'Sarah Connor',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      email: 'sarah.c@corporate.io',
      role: 'Billing Lead',
      action: 'Requested refund for subscription SUB-9921',
      category: 'Billing',
      timestamp: new Date(Date.now() - 110 * 60000),
      status: 'Pending'
    }
  ]);

  constructor() {
    this.startSimulation();
  }

  addToast(type: ToastMessage['type'], title: string, message: string) {
    const id = 'TOAST-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    const newToast: ToastMessage = { id, type, title, message, timestamp: new Date() };
    
    // Add to toasts list
    this.toasts.update(current => [newToast, ...current].slice(0, 5));
    
    // Auto remove toast after 5 seconds
    setTimeout(() => {
      this.removeToast(id);
    }, 5000);
  }

  removeToast(id: string) {
    this.toasts.update(current => current.filter(t => t.id !== id));
  }

  private startSimulation() {
    // Core telemetry update tick (every 3.5 seconds)
    setInterval(() => {
      // 1. Update CPU Load (simulate fluctuations around current value)
      this.cpuLoad.update(current => {
        const change = (Math.random() - 0.5) * 12; // -6% to +6%
        const next = Math.max(10, Math.min(98, Math.round(current + change)));
        
        // Trigger alert on high CPU load
        if (next > 85) {
          this.addToast('danger', 'System Performance Alert', `Node CPU load spiked to ${next}%! Active threads throttled.`);
        }
        return next;
      });

      // 2. Update Memory Usage
      this.memoryUsage.update(current => {
        const change = (Math.random() - 0.5) * 3; // -1.5% to +1.5%
        return parseFloat(Math.max(30, Math.min(95, current + change)).toFixed(1));
      });

      // 3. Update latencies
      this.serverLatencies.update(current => ({
        usEast: Math.max(30, Math.min(100, Math.round(current.usEast + (Math.random() - 0.5) * 6))),
        euWest: Math.max(65, Math.min(150, Math.round(current.euWest + (Math.random() - 0.5) * 10))),
        apSouth: Math.max(110, Math.min(220, Math.round(current.apSouth + (Math.random() - 0.5) * 14)))
      }));

      // 4. Increment revenue slightly
      const revIncrement = parseFloat((Math.random() * 85 + 15).toFixed(2));
      this.totalRevenue.update(current => current + revIncrement);
      
      // Update sparklines
      this.revenueSparkline.update(current => {
        const next = [...current.slice(1)];
        next.push(Math.round((this.totalRevenue() / 1000) * 10) / 10);
        return next;
      });

      // 5. Active users (small jitter)
      const userChange = Math.round((Math.random() - 0.45) * 30); // slight positive trend
      this.activeUsers.update(current => current + userChange);
      
      this.usersSparkline.update(current => {
        const next = [...current.slice(1)];
        next.push(parseFloat((this.activeUsers() / 1000).toFixed(1)));
        return next;
      });

      // 6. Occasional random transaction event (15% chance per tick)
      if (Math.random() < 0.18) {
        this.triggerRandomEvent();
      }

    }, 3500);
  }

  private triggerRandomEvent() {
    const events = [
      {
        type: 'success' as const,
        title: 'New Account Upgrade',
        msg: 'User "OmniCorp" upgraded subscription to Premium Enterprise.',
        action: 'OmniCorp upgraded subscription to Tier-3 Enterprise plan',
        category: 'Billing' as const,
        user: 'Sarah Connor',
        role: 'Billing Lead',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        email: 'sarah.c@corporate.io'
      },
      {
        type: 'info' as const,
        title: 'Deployment Success',
        msg: 'V2.6.2 build successfully deployed to multi-region edge clusters.',
        action: 'Deployed build v2.6.2 to production nodes',
        category: 'System' as const,
        user: 'Harsh',
        role: 'Super Admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        email: 'harshgautam1607@gmai.com'
      },
      {
        type: 'danger' as const,
        title: 'Security Warning',
        msg: 'Brute-force SSH attack blocked from 198.51.100.42.',
        action: 'Blocked 24 login attempts from IP 198.51.100.42',
        category: 'Security' as const,
        user: 'David Chen',
        role: 'DevOps Engineer',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        email: 'd.chen@corporate.io'
      },
      {
        type: 'info' as const,
        title: 'Access Granted',
        msg: 'Team member "Alex Mercer" onboarded to development team.',
        action: 'Granted read-write access to repository src/db',
        category: 'Team' as const,
        user: 'Elena Rostova',
        role: 'Product Manager',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        email: 'elena.r@corporate.io'
      }
    ];

    const event = events[Math.floor(Math.random() * events.length)];
    
    // Add toast banner
    this.addToast(event.type, event.title, event.msg);

    // Append to audit logs list
    const id = 'LOG-' + Math.floor(1000 + Math.random() * 9000);
    const newLog: AuditLog = {
      id,
      user: event.user,
      avatar: event.avatar,
      email: event.email,
      role: event.role,
      action: event.action,
      category: event.category,
      timestamp: new Date(),
      status: event.type === 'danger' ? 'Failed' : 'Success'
    };

    this.auditLogs.update(current => [newLog, ...current].slice(0, 100));
  }
}
