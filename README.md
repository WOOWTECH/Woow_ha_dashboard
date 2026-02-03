# Woow HA Dashboard

<div align="center">

**A Modern Home Assistant Dashboard Built with Next.js**

[English](#english) | [中文](#中文)

</div>

---

## English

### Overview

Woow HA Dashboard is a modern, feature-rich web dashboard for [Home Assistant](https://www.home-assistant.io/). Built with Next.js 16 and React 19, it provides a beautiful and responsive interface to control your smart home devices through WebSocket connection.

### Features

#### Device Controls (35+ Domains)
- **Lighting** - Brightness, color temperature, RGB color picker, favorite colors
- **Climate** - HVAC controls, temperature, fan modes, presets
- **Media Player** - Playback controls, volume, media browser, album art
- **Covers** - Blinds, curtains, garage doors with position control
- **Switches & Input Booleans** - Toggle controls
- **Fans** - Speed, direction, oscillation
- **Locks** - Lock/unlock with status
- **Vacuums** - Start, stop, return to base, locate
- **Cameras** - Live stream support
- **Sensors & Binary Sensors** - Real-time status display
- **Alarm Panels** - Arm/disarm controls
- **Humidifiers & Water Heaters** - Humidity and temperature control
- **Valves** - Open/close controls
- **Weather** - Current conditions display
- **Device Trackers** - Location status
- **Automations & Scripts** - Trigger and control
- **Scenes** - Scene editor with entity state capture
- **Blueprints** - Blueprint management and creation
- **Input Numbers & Selects** - Slider and dropdown controls
- **Timers & Counters** - Time-based controls
- **Updates** - System update notifications

#### Dashboard Features
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Real-time Updates** - WebSocket subscription for instant state changes
- **Area & Floor Organization** - Group entities by location
- **Label System** - Custom labels with color coding
- **Search & Filter** - Quick entity search with domain/area/label filters
- **History Charts** - Entity state history visualization
- **Activity Feed** - Logbook integration
- **Calendar Integration** - FullCalendar with HA calendar entities
- **Todo Lists** - Task management with HA todo entities
- **Notifications** - Persistent notification center
- **Dark/Light Theme** - Theme switching support
- **Local Authentication** - Optional dashboard-level password protection

### Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| [Next.js](https://nextjs.org/) | 16.1.1 | React framework with App Router |
| [React](https://react.dev/) | 19.2.3 | UI library |
| [TypeScript](https://www.typescriptlang.org/) | 5.x | Type safety |
| [Tailwind CSS](https://tailwindcss.com/) | 4.x | Styling |
| [Zustand](https://zustand-demo.pmnd.rs/) | 5.x | State management |
| [home-assistant-js-websocket](https://github.com/home-assistant/home-assistant-js-websocket) | 9.6.0 | HA WebSocket client |
| [Framer Motion](https://www.framer.com/motion/) | 12.x | Animations |
| [Recharts](https://recharts.org/) | 3.x | Charts |
| [FullCalendar](https://fullcalendar.io/) | 6.x | Calendar |
| [Lucide React](https://lucide.dev/) | 0.562.0 | Icons |
| [Material Design Icons](https://pictogrammers.com/library/mdi/) | 7.x | Additional icons |

### Installation

#### Prerequisites
- Node.js 18+
- npm, yarn, pnpm, or bun
- Home Assistant instance with WebSocket API enabled

#### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/WOOWTECH/Woow_ha_dashboard.git
   cd Woow_ha_dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Configuration

On first launch, you'll need to configure:

1. **Home Assistant URL**
   - Example: `http://192.168.1.100:8123` or `https://your-ha-instance.duckdns.org`

2. **Long-Lived Access Token**
   - Go to your Home Assistant Profile → Security → Long-Lived Access Tokens
   - Create a new token and copy it

3. **Optional: Local Authentication**
   - Set a username/password to protect dashboard access

### Project Structure

```
src/
├── app/                    # Next.js App Router pages
├── components/             # Shared React components
│   ├── ui/                 # Base UI components (Button, Card, Modal...)
│   ├── layout/             # Layout components (AppShell, Sidebar...)
│   ├── entities/           # Entity display components
│   ├── charts/             # Chart components
│   └── ...
├── features/               # Feature modules (35+ domains)
│   ├── lights/             # Light controls
│   ├── climate/            # Climate controls
│   ├── media-player/       # Media player controls
│   ├── scenes/             # Scene editor
│   ├── settings/           # Settings pages
│   └── ...
├── context/                # React Context providers
├── hooks/                  # Custom React hooks
├── lib/                    # Utilities and HA connection
│   ├── ha/                 # Home Assistant WebSocket
│   └── auth/               # Authentication helpers
├── stores/                 # Zustand state stores
└── types/                  # TypeScript type definitions
```

### Building for Production

```bash
npm run build
npm run start
```

### Network Access

To access from other devices on your network:

```bash
npm run dev -- -H 0.0.0.0
```

Then access via `http://<your-ip>:3000`

---

## 中文

### 專案介紹

Woow HA Dashboard 是一個現代化、功能豐富的 [Home Assistant](https://www.home-assistant.io/) 網頁儀表板。使用 Next.js 16 和 React 19 構建，透過 WebSocket 連接提供美觀且響應式的介面來控制您的智慧家庭設備。

### 功能特色

#### 設備控制 (35+ 網域)
- **燈光控制** - 亮度、色溫、RGB 顏色選擇器、收藏顏色
- **空調控制** - 暖通空調控制、溫度、風扇模式、預設
- **媒體播放器** - 播放控制、音量、媒體瀏覽器、專輯封面
- **窗簾/捲門** - 百葉窗、窗簾、車庫門位置控制
- **開關與輸入布林** - 開關控制
- **風扇** - 風速、方向、擺動
- **門鎖** - 鎖定/解鎖狀態
- **掃地機器人** - 啟動、停止、返回基座、定位
- **攝影機** - 即時串流支援
- **感測器與二元感測器** - 即時狀態顯示
- **警報面板** - 布防/撤防控制
- **加濕器與熱水器** - 濕度和溫度控制
- **閥門** - 開/關控制
- **天氣** - 目前天氣狀況顯示
- **設備追蹤器** - 位置狀態
- **自動化與腳本** - 觸發與控制
- **場景** - 場景編輯器，支援實體狀態擷取
- **藍圖** - 藍圖管理與建立
- **輸入數字與選擇** - 滑桿和下拉選單控制
- **計時器與計數器** - 時間相關控制
- **更新** - 系統更新通知

#### 儀表板功能
- **響應式設計** - 支援桌面、平板和手機
- **即時更新** - WebSocket 訂閱，即時狀態變化
- **區域與樓層組織** - 依位置分組實體
- **標籤系統** - 自訂標籤與顏色編碼
- **搜尋與過濾** - 快速實體搜尋，支援網域/區域/標籤過濾
- **歷史圖表** - 實體狀態歷史視覺化
- **活動記錄** - 日誌整合
- **日曆整合** - FullCalendar 與 HA 日曆實體
- **待辦清單** - 與 HA 待辦實體整合的任務管理
- **通知中心** - 持久性通知中心
- **深色/淺色主題** - 主題切換支援
- **本地認證** - 可選的儀表板層級密碼保護

### 技術棧

| 技術 | 版本 | 用途 |
|------|------|------|
| [Next.js](https://nextjs.org/) | 16.1.1 | React 框架與 App Router |
| [React](https://react.dev/) | 19.2.3 | UI 函式庫 |
| [TypeScript](https://www.typescriptlang.org/) | 5.x | 型別安全 |
| [Tailwind CSS](https://tailwindcss.com/) | 4.x | 樣式 |
| [Zustand](https://zustand-demo.pmnd.rs/) | 5.x | 狀態管理 |
| [home-assistant-js-websocket](https://github.com/home-assistant/home-assistant-js-websocket) | 9.6.0 | HA WebSocket 客戶端 |
| [Framer Motion](https://www.framer.com/motion/) | 12.x | 動畫 |
| [Recharts](https://recharts.org/) | 3.x | 圖表 |
| [FullCalendar](https://fullcalendar.io/) | 6.x | 日曆 |
| [Lucide React](https://lucide.dev/) | 0.562.0 | 圖示 |
| [Material Design Icons](https://pictogrammers.com/library/mdi/) | 7.x | 額外圖示 |

### 安裝

#### 前置需求
- Node.js 18+
- npm、yarn、pnpm 或 bun
- 已啟用 WebSocket API 的 Home Assistant 實例

#### 設定步驟

1. **複製儲存庫**
   ```bash
   git clone https://github.com/WOOWTECH/Woow_ha_dashboard.git
   cd Woow_ha_dashboard
   ```

2. **安裝依賴**
   ```bash
   npm install
   # 或
   yarn install
   # 或
   pnpm install
   ```

3. **執行開發伺服器**
   ```bash
   npm run dev
   ```

4. **在瀏覽器開啟**
   ```
   http://localhost:3000
   ```

### 設定說明

首次啟動時，您需要設定：

1. **Home Assistant URL**
   - 範例：`http://192.168.1.100:8123` 或 `https://your-ha-instance.duckdns.org`

2. **長期存取權杖 (Long-Lived Access Token)**
   - 前往 Home Assistant 個人檔案 → 安全性 → 長期存取權杖
   - 建立新權杖並複製

3. **可選：本地認證**
   - 設定使用者名稱/密碼以保護儀表板存取

### 專案結構

```
src/
├── app/                    # Next.js App Router 頁面
├── components/             # 共用 React 元件
│   ├── ui/                 # 基礎 UI 元件 (Button, Card, Modal...)
│   ├── layout/             # 布局元件 (AppShell, Sidebar...)
│   ├── entities/           # 實體顯示元件
│   ├── charts/             # 圖表元件
│   └── ...
├── features/               # 功能模組 (35+ 網域)
│   ├── lights/             # 燈光控制
│   ├── climate/            # 空調控制
│   ├── media-player/       # 媒體播放器控制
│   ├── scenes/             # 場景編輯器
│   ├── settings/           # 設定頁面
│   └── ...
├── context/                # React Context 提供者
├── hooks/                  # 自訂 React Hooks
├── lib/                    # 工具與 HA 連接
│   ├── ha/                 # Home Assistant WebSocket
│   └── auth/               # 認證輔助函式
├── stores/                 # Zustand 狀態存儲
└── types/                  # TypeScript 型別定義
```

### 建置正式版本

```bash
npm run build
npm run start
```

### 區網存取

若要從區域網路的其他設備存取：

```bash
npm run dev -- -H 0.0.0.0
```

然後透過 `http://<您的IP>:3000` 存取

---

## License / 授權條款

This project is proprietary software owned by WOOWTECH.

本專案為 WOOWTECH 所有的專有軟體。

---

<div align="center">

**Made with ❤️ by [WOOWTECH](https://github.com/WOOWTECH)**

</div>
