# HA Dashboard - Product Requirements Document (PRD)

**Version:** 1.0.0
**Date:** 2026-02-05
**Author:** Claude AI Assistant
**Status:** Active Development

---

## 1. Executive Summary / 執行摘要

### English
HA Dashboard is a modern, feature-rich web interface for Home Assistant that provides a beautiful glass-morphism UI design with comprehensive smart home control capabilities. The application connects to Home Assistant via WebSocket and offers real-time device control, scene management, automation configuration, and more.

### 中文
HA Dashboard 是一個現代化、功能豐富的 Home Assistant 網頁介面，提供美觀的玻璃擬態 UI 設計，具備全面的智慧家庭控制功能。應用程式透過 WebSocket 連接 Home Assistant，提供即時設備控制、場景管理、自動化配置等功能。

---

## 2. Product Overview / 產品概述

### 2.1 Vision / 願景
Create the most intuitive and visually stunning Home Assistant dashboard that enables users to control their smart home with ease and elegance.

### 2.2 Target Users / 目標用戶
- Home Assistant enthusiasts seeking a better UI experience
- Smart home users who want a mobile-friendly dashboard
- Tech-savvy homeowners looking for customization options

### 2.3 Key Differentiators / 核心差異化
1. **Glass Morphism Design** - Modern, elegant visual style
2. **Mobile-First Approach** - Optimized for all screen sizes
3. **35+ Domain Support** - Comprehensive device coverage
4. **Real-time Updates** - Instant state synchronization via WebSocket
5. **Customizable Branding** - Site title, icon, and primary color

---

## 3. Technical Architecture / 技術架構

### 3.1 Technology Stack

| Category | Technology | Version |
|----------|------------|---------|
| Framework | Next.js | 16.1.1 |
| UI Library | React | 19.2.3 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 4.x |
| State Management | Zustand | 5.0.10 |
| Animation | Framer Motion | 12.26.2 |
| HA Connection | home-assistant-js-websocket | 9.6.0 |
| Icons | Lucide React + MDI | Latest |
| Charts | Recharts | 3.6.0 |
| Calendar | FullCalendar | 6.1.20 |

### 3.2 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Client (Browser)                        │
├─────────────────────────────────────────────────────────────┤
│  Next.js App Router                                          │
│  ├── pages/ (Login, Dashboard, Scenes, Settings, etc.)      │
│  ├── components/ (UI, Layout, Entities)                     │
│  └── features/ (Auth, Lights, Media, Climate, etc.)         │
├─────────────────────────────────────────────────────────────┤
│  State Management (Zustand)                                  │
│  ├── siteSettingsStore (branding, theme)                    │
│  ├── entityStore (HA entities cache)                        │
│  └── notificationsStore (alerts)                            │
├─────────────────────────────────────────────────────────────┤
│  WebSocket Connection (home-assistant-js-websocket)         │
│  ├── Authentication (Long-lived access token)               │
│  ├── Entity subscriptions                                   │
│  └── Service calls                                          │
├─────────────────────────────────────────────────────────────┤
│                    Home Assistant Core                       │
│  ├── Entities (lights, switches, sensors, etc.)             │
│  ├── Services (turn_on, turn_off, set_temperature, etc.)    │
│  └── Automation & Scenes                                    │
└─────────────────────────────────────────────────────────────┘
```

### 3.3 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Main entry point
│   ├── login/              # Login page
│   ├── scenes/             # Scene management pages
│   ├── blueprints/         # Blueprint pages
│   └── providers.tsx       # Global providers
├── components/
│   ├── ui/                 # Base UI components
│   ├── layout/             # Layout components (Sidebar, Header, etc.)
│   ├── entities/           # Entity cards and controls
│   └── woow/               # Custom glass morphism components
├── features/
│   ├── auth/               # Authentication
│   ├── lights/             # Light controls
│   ├── climate/            # Climate/HVAC controls
│   ├── media-player/       # Media player controls
│   ├── scenes/             # Scene management
│   ├── settings/           # Settings views
│   └── ...                 # Other domain features
├── context/                # React contexts
├── hooks/                  # Custom React hooks
├── stores/                 # Zustand stores
└── lib/                    # Utilities and helpers
```

---

## 4. Features / 功能特點

### 4.1 Core Features (MVP)

#### 4.1.1 Authentication / 認證
- [x] Home Assistant URL configuration
- [x] Long-lived access token authentication
- [x] Auto-reconnect on connection loss
- [x] Credential persistence (localStorage)

#### 4.1.2 Dashboard / 儀表板
- [x] Entity overview by domain
- [x] Real-time state updates
- [x] Quick actions (toggle, dim, etc.)
- [x] Area-based grouping

#### 4.1.3 Supported Domains (35+)

| Domain | Features |
|--------|----------|
| Light | On/off, brightness, color temperature, RGB color |
| Switch | Toggle on/off |
| Climate | Temperature, HVAC mode, fan mode |
| Cover | Open, close, position, tilt |
| Fan | On/off, speed, direction |
| Lock | Lock/unlock |
| Media Player | Play, pause, volume, source, media browse |
| Vacuum | Start, stop, dock, locate |
| Camera | Live stream, snapshot |
| Scene | Activate |
| Automation | Enable/disable, trigger |
| Script | Execute |
| Button | Press |
| Input Boolean | Toggle |
| Input Number | Set value |
| Input Select | Select option |
| Input Text | Set text |
| Input Datetime | Set date/time |
| Input Button | Press |
| Timer | Start, pause, cancel |
| Counter | Increment, decrement, reset |
| Person | Location tracking |
| Device Tracker | Presence detection |
| Weather | Current conditions, forecast |
| Calendar | Events |
| Todo | Task management |
| Remote | IR/RF commands |
| Humidifier | On/off, mode, target humidity |
| Water Heater | Temperature, mode |
| Alarm Panel | Arm/disarm |
| Siren | On/off, tone |
| Select | Option selection |
| Number | Value adjustment |
| Lawn Mower | Start, stop, dock |
| Valve | Open, close |
| Date | Set date |

### 4.2 Advanced Features

#### 4.2.1 Scene Management / 場景管理
- [x] Scene list view
- [x] Scene editor (create/edit)
- [x] Entity state configuration
- [x] Icon and color customization

#### 4.2.2 Blueprint Support / 藍圖支援
- [x] Blueprint browser
- [x] Blueprint import from URL
- [x] Automation creation from blueprints

#### 4.2.3 Settings & Customization / 設定與自訂
- [x] Site branding (title, icon, color)
- [x] Theme (light/dark mode)
- [x] User management
- [x] Area management
- [x] Label management
- [x] Permission management

### 4.3 UI/UX Features

- [x] Glass morphism design system
- [x] Responsive layout (desktop, tablet, mobile)
- [x] Animated transitions (Framer Motion)
- [x] Mobile bottom navigation
- [x] Mobile sidebar drawer
- [x] Toast notifications
- [x] Loading states and skeletons

---

## 5. Performance Optimizations / 效能優化

### 5.1 Implemented Optimizations

1. **Lazy Loading Heavy Components**
   - AppShell and ModalManager are lazy-loaded
   - Prevents @mdi/js (~7MB) from loading on initial page
   - Login page loads first, dashboard loads on demand

2. **Icon Library Optimization**
   - Created `iconUtils.ts` with fallback icons
   - Initial page components use Lucide icons or embedded fallbacks
   - Full MDI icon picker only loads in settings/scenes pages

3. **Zustand State Management**
   - Efficient selector-based subscriptions
   - Prevents unnecessary re-renders

4. **Next.js Turbopack**
   - Fast development builds
   - Optimized production bundles

### 5.2 Metrics

| Metric | Before | After |
|--------|--------|-------|
| Initial HTML Response | ~1s | ~60ms |
| Login Page Bundle | ~7MB | ~1MB (estimated) |
| Build Time | 15s | 8s |

---

## 6. Known Issues & Technical Debt / 已知問題與技術債

### 6.1 Current Issues

1. **MdiIconPicker Still Loads @mdi/js**
   - Impact: ~7MB bundle on settings/scenes pages
   - Solution: Create virtualized icon picker with search API

2. **No Offline Support**
   - Impact: Requires constant connection
   - Solution: Implement service worker + PWA

3. **No Multi-language Support**
   - Impact: English-only UI
   - Solution: Add i18n (next-intl or similar)

### 6.2 Technical Debt

1. Console logging statements need cleanup
2. Some components could be further split for code splitting
3. Test coverage needed

---

## 7. Roadmap / 發展路線圖

### Phase 1: Current (v0.1.0)
- [x] Core dashboard functionality
- [x] 35+ domain support
- [x] Scene management
- [x] Settings & branding

### Phase 2: Near-term (v0.2.0)
- [ ] Blueprint import UI
- [ ] History/activity log view
- [ ] Entity filtering and search
- [ ] PWA support

### Phase 3: Mid-term (v0.3.0)
- [ ] Multi-language support
- [ ] Custom dashboard layouts
- [ ] Energy monitoring dashboard
- [ ] Voice control integration

### Phase 4: Long-term (v1.0.0)
- [ ] Plugin/extension system
- [ ] Community theme marketplace
- [ ] Mobile native apps (React Native)
- [ ] AI-powered automation suggestions

---

## 8. Security Considerations / 安全考量

1. **Authentication**
   - Long-lived access tokens stored in localStorage
   - Tokens should be rotated periodically
   - HTTPS recommended for production

2. **Data Handling**
   - No sensitive data sent to external servers
   - All communication is direct to user's HA instance

3. **Input Validation**
   - URL validation before connection
   - Token format validation

---

## 9. Deployment / 部署

### 9.1 Development
```bash
npm install
npm run dev -- --port 3001
```

### 9.2 Production
```bash
npm run build
npm start
```

### 9.3 Docker (Recommended)
```dockerfile
# Example Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 10. Appendix / 附錄

### 10.1 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |

### 10.2 Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### 10.3 References
- [Home Assistant WebSocket API](https://developers.home-assistant.io/docs/api/websocket/)
- [home-assistant-js-websocket](https://github.com/home-assistant/home-assistant-js-websocket)
- [Next.js Documentation](https://nextjs.org/docs)

---

**Document History**

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-02-05 | Claude AI | Initial PRD creation |
