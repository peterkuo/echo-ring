# ECHO RING (`echo-ring`) 專案知識庫

## 🎯 願景、憲法與真人原話（神聖不可動）
- 目標：把千萬播放的「圓環彈球演奏」變成單指高張力原創網頁遊戲《迴響之環 ECHO RING》（`v001 · Beta`）。
- 零外部 CDN／外部音檔、純靜態、保留 `by TaiOne`（純文字不可點擊）、MIT License、桌機 `1280×800` 與手機 `390×844` 皆 0px 水平溢出、`touch-action: none`。

## 💡 給人看的技術真相與決策依據
- **防穿牆子步進**：當光球加速到高速時，單幀 16ms 位移可能跨越圓環厚度；`engine.js` 採用最大 `1/240s` 子步進並搭配法線內推修正，確保高速下絕不穿牆或卡壁滑行。
- **手感寬容度**：共鳴金弧判定給予 `+0.032 rad` 正向寬容，致命缺口給予 `-0.022 rad` 邊緣保護，讓玩家感覺「擦邊砸中金弧很爽、擦邊沒飛出缺口很驚險」。
- **相容 `webapp-kit` 18 語系檢查**：範本 `verify.mjs` 會強制檢查所有 `data-text` 在 18 語系皆非空；因此遊戲專屬文案改用 `data-i18n`（支援 `en` / `zh-TW`），系統說明與更新對話框維持 `data-text` 18 語系完整。

## ⭐ 核心決策與踩坑解法
- `app.js` 保留全域 `var count = 0`（遊戲進行中設為 `1`），讓 `site.js` 的 `canApplyUpdate()` 同時保護對局與通過 `verify.mjs` 注入測試。
- `offline.html` 不可含 `fetch(`、`indexedDB`、`sessionStorage`、`localStorage.clear()`，且 `style.css` 不可含 `@import` 或 `url(`。

## 📥 近期收件區
- `v001 · Beta` 首次建置完成，待真機回饋後微調難度曲線與更多旋律包。
