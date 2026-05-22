# Harsh Vault 🛡️ — Enterprise Analytics Dashboard

Welcome to **Harsh Vault**, a premium-grade, state-of-the-art Enterprise Analytics and Telemetry Dashboard built using **Angular**. Featuring a highly refined glassmorphic interface, smooth HSL-tailored dark and light canvases, and interactive real-time simulated telemetry feeds, Harsh Vault provides an executive-level overview of infrastructure health, audit security events, and operator management.

---

## ✨ Features at a Glance

### 🖥️ Real-time Telemetry Simulation
* **Live System Metrics**: Continuously monitors and updates CPU Load, Memory Usage, and server latency across three global regions (US-East, EU-West, AP-South) using reactive Angular signals.
* **Smart Alert Banners**: Evaluates CPU trends dynamically and triggers micro-animated alert toasts if memory or thread usage breaches configured high thresholds (e.g. 85% CPU spikes).

### 📊 Lightweight Custom Data Visualizations
* **Telemetry Latency Line Chart**: A high-performance, responsive custom SVG line chart showcasing server latencies over time.
* **Category Share Doughnut Chart**: A beautifully animated audit log classification chart showcasing event distributions (Security, Billing, Team, System) with smooth SVG path renders.
* **Executive KPI Tiles**: Real-time revenue trackers and active user growth numbers featuring dynamic micro-sparkline components showing performance direction.

### 🛡️ Secure Principal Administrator Profile
* Fully functional profile administration pane dedicated to the primary operator:
  * **Operator Name**: `Harsh`
  * **System Gateway Email**: `harshgautam1607@gmai.com`
  * **Role Privilege**: Super Admin (Full Root)
  * **Security Configs**: Commit configuration properties and instantly refresh the secure system telemetry environment with local verification alerts.

### 📜 Robust Audit Logs & Filtering
* Full audit trail detailing event categories, action descriptors, timestamps, and execution status.
* Interactive status filtering (Success, Pending, Failed) and category scopes (Security, Billing, Team, System) with real-time log ingestion.

---

## 🎨 Premium Design System

Harsh Vault is crafted using a modular custom **Vanilla CSS** design system.
* **Harmonious Palettes**: Customized HSL variables enabling seamless switching between high-contrast Dark Mode and soft, modern Light Mode.
* **Glassmorphism Grid**: Elegant card overlays relying on CSS backdrop-filter blurs, subtle multi-layered borders, and responsive grid layouts.
* **Vibrant Micro-Animations**: Smooth hover transitions, pulsing status indicators, active alert notifications, and layout slide-in effects to enhance overall user experience.

---

## 🚀 Getting Started

To run the application locally, make sure you have [Node.js](https://nodejs.org/) installed.

### 1. Installation
Clone the repository (or navigate to the project directory) and install all local npm packages:
```powershell
npm install
```

### 2. Development Server
Since Angular CLI is installed locally in your workspace, start the server using npm or npx instead of a global `ng` package:

**Option A (Recommended):**
```powershell
npm start
```

**Option B:**
```powershell
npx ng serve
```

Once started, open your web browser and navigate to:
👉 **[http://localhost:4200](http://localhost:4200)**

### 3. Production Build
To build the highly optimized distribution bundle (minified, optimized treeshaking, asset budgets applied):
```powershell
npm run build
```
The production bundle is generated inside the `dist/enterprise-analytics-dashboard` folder.

---

## 📁 Project Structure

The project follows a clean, component-driven directory layout:

```text
src/
├── app/
│   ├── components/            # Reusable display & charting widgets
│   │   ├── line-chart/        # Telemetry latency SVG line chart
│   │   ├── doughnut-chart/    # Audit distribution SVG circle chart
│   │   ├── kpi-card/          # Executive stat tiles & growth sparklines
│   │   ├── server-health/     # Real-time multi-region health indicators
│   │   └── notification-toast/# Dynamic slide-in alert overlays
│   │
│   ├── pages/                 # Full screen page templates
│   │   ├── dashboard/         # Main overview, executive KPIs, and live charts
│   │   ├── team-logs/         # Comprehensive audit records table & filters
│   │   └── settings/          # System preferences & profile administration
│   │
│   ├── services/              # Core business logic & state managers
│   │   └── telemetry.ts       # Signal-based live data simulation & audit triggers
│   │
│   ├── app.html               # Base layout, glassmorphic sidebar & top bar
│   ├── app.ts                 # Main component routing container
│   ├── app.routes.ts          # Declarative router pathways
│   └── app.config.ts          # Angular application configurations
│
├── styles.css                 # Global CSS design tokens, HSL themes, and animations
└── index.html                 # Main application index skeleton & title
```

---

## 🛠️ Built With

* **Framework**: [Angular 21](https://angular.dev/) (Signal-driven state, standalone architecture, clean component isolation)
* **Logic**: TypeScript (Type-safe structures, strong interfaces)
* **Styling**: Vanilla CSS (Custom properties, grid layouts, fluid media queries, keyframe animations)
* **Icons & Assets**: Fully-scalable inline SVGs for zero latency and infinite crispness

---

## 👤 Owner Details

* **Operator**: **Harsh**
* **System Email**: **[harshgautam1607@gmai.com](mailto:harshgautam1607@gmai.com)**
* **Repository URL**: **[GitHub Repo](https://github.com/HARSH-1607/Enterprise-Analytics-Dashboard)**
