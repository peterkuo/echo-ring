# ECHO RING (`echo-ring`) 專案規範與例外

- 遵循 `C:\projects\webApp\webapp-kit\AGENTS.md` 與專案內 `docs/WEBAPP-RULES.md`。
- 本專案為純靜態、零外部 CDN／外部音檔的單指節奏物理網頁遊戲。
- **專案例外與設計確認**：
  - 深色高對比深空霓虹視覺主題（`#070a14` 背景），強化光球、共鳴金弧與致命缺口辨識度。
  - 遊戲專屬 UI 文字支援 `en` 與 `zh-TW`（透過 `app.js` 內建雙語表與 `data-i18n`），同時完整保留 `webapp-kit` 18 語系 `locales.js` 結構與全部 `verify.mjs` 檢查。
  - `app.js` 保留全域 `var count`（遊戲進行中為 `1`，待機／結束為 `0`）供 `site.js` 的 `canApplyUpdate()` 判斷不中斷對局。
- **常用指令**：
  - 產生圖示：`node tools/icons.mjs`
  - 同步離線單檔：`node tools/prepare-preview.mjs`
  - 執行自動化驗收：`node --test tools/verify.mjs`
  - 本機預覽：`node tools/preview.mjs`
