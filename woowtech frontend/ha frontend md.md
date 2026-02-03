這些檔案包含了 **HTML 結構 (render)** 與 **CSS 樣式 (static styles)**，是讓 Claude 達成 1:1 復刻的最核心素材。

### **1\. 核心控制類實體 (Complex Controls)**

這些實體包含滑塊、撥盤與複雜的狀態切換，是 UI 復刻難度最高也最重要的部分。

* **燈光 (Light):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-light.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-light.ts)  
* **空調/溫控 (Climate):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-climate.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-climate.ts)  
* **風扇 (Fan):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-fan.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-fan.ts)  
* **窗簾/蓋板 (Cover):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-cover.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-cover.ts)  
* **媒體播放器 (Media Player):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-media\_player.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-media_player.ts)  
* **除濕機/加濕機 (Humidifier):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-humidifier.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-humidifier.ts)  
* **熱水器 (Water Heater):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-water\_heater.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-water_heater.ts)  
* **掃地機器人 (Vacuum):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-vacuum.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-vacuum.ts)

### **2\. 開關與基礎互動類 (Simple/Standard Controls)**

* **開關/通用 (Switch/Default):** (多數簡單實體共用此邏輯) [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-default.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-default.ts)  
* **門鎖 (Lock):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-lock.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-lock.ts)  
* **警報面板 (Alarm Control Panel):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-alarm\_control\_panel.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-alarm_control_panel.ts)  
* **閥門 (Valve):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-valve.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-valve.ts)  
* **警報器 (Siren):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-siren.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-siren.ts)

### **3\. 資訊與感測器類 (Sensor & Info)**

* **感測器 (Sensor):** (包含歷史圖表配置) [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-sensor.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-sensor.ts)  
* **二位元感測器 (Binary Sensor):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-binary\_sensor.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-binary_sensor.ts)  
* **天氣 (Weather):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-weather.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-weather.ts)  
* **更新 (Update):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-update.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-update.ts)  
* **計時器 (Timer):** [https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-timer.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/dialogs/more-info/controls/more-info-timer.ts)

### **4\. 必備的全局樣式 (Global Styles & Variables)**

**這兩個檔案強烈建議一定要給 Claude**，否則它無法知道原生 UI 的顏色變數、圓角數值與陰影定義。

* **全域 CSS 變數定義 (必帶):** [https://github.com/home-assistant/frontend/blob/dev/src/resources/ha-style.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/resources/ha-style.ts)  
* **通用控制組件樣式:** [https://github.com/home-assistant/frontend/blob/dev/src/resources/styles.ts](https://www.google.com/search?q=https://github.com/home-assistant/frontend/blob/dev/src/resources/styles.ts)

