# 專案交接 (`echo-ring` · 《迴響之環 ECHO RING》)

## 目標與使用情境
- 建立全新原創單指節奏物理網頁遊戲《迴響之環 ECHO RING》（`v001 · Beta`），讓手機單指左右滑動或桌機滑鼠拖曳／方向鍵即可旋轉同心霓虹圓環，反彈演奏旋律並衝刺破環高分。
- 支援無盡模式、每日一曲（Daily Melody Seed）與「從死前 2 環接手」URL 踢館（`#c=...`）。

## 使用者已確認的偏好、專案例外及原因
- 已授權實作、`git` 提交與 `gh` 推送發布 GitHub Pages（試玩版 `v001 · Beta`）。
- 保留純文字 `by TaiOne`（不可點擊）、MIT License、GoatCounter `/echo-ring/`、零外部 CDN／音檔。
- 遊戲介面採用深空高對比霓虹風格，Canvas 設定 `touch-action: none`。

## 檔案分工、資料保存、版本與快取機制
- `engine.js`：純物理引擎、角度正規化、子步進防穿牆反射、確定性 PRNG（Mulberry32 + FNV-1a）、6 組旋律音階、每日種子、URL 踢館編解碼（相容瀏覽器與 Node 單元測試）。
- `audio.js`：純 WebAudio FM 電鋼琴／馬林巴琴合成器、立體聲迴響、動態低通濾波器、八度泛音（≥3 環）與 Kick/Hi-hat 鼓組（≥5 環）、破環玻璃碎裂＋Sub-bass 衝擊波。
- `app.js`：Canvas 渲染、同心圓聲波紋章（Echo Crest）成績卡、單指滑動與鍵盤控制、雙語切換（`en`/`zh-TW`）與 `localStorage` 最高分保存。
- `index.html` / `style.css`：單頁響應式深空介面，支援 `1280×800` 與 `390×844` 零水平溢出。
- `sw.js` / `version.js` / `offline.html`：PWA 快取與單檔離線版（`v001`）。

## 單檔離線版產生與驗收、授權和素材來源
- 透過 `node tools/prepare-preview.mjs` 產生 `offline.html`，內聯所有核心腳本（`version.js`, `locales.js`, `engine.js`, `audio.js`, `app.js`）與完整 MIT 授權。
- 所有圖示（`icons/app-180.png`, `192.png`, `512.png`）皆由 `tools/icons.mjs` 原創程式生成；所有音效皆由 `audio.js` 即時合成，零第三方素材。

## 本次更新的通用偏好與範本同步狀態
- 以最新版 `webapp-kit` (`tools/new.mjs echo-ring`) 建立，已補齊 18 語系 `tools/directory-names.json`。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- 依本次協調指示，本子任務不修改 `webApps` 公開目錄，交由主協調者統一收尾登記。

## 本機預覽、測試、建置及發布指令
- `node tools/icons.mjs`
- `node tools/prepare-preview.mjs`
- `node --test tools/verify.mjs`
- `node tools/preview.mjs`

## GitHub 儲存庫、分支、Pages 來源、正式網址
- Repo：`https://github.com/peterkuo/echo-ring`（branch `main`）
- Pages：`https://peterkuo.github.io/echo-ring/`

## 如何查核線上版本與本機待發布內容
- 線上開啟 `https://peterkuo.github.io/echo-ring/` 核對頁首 `v001 · Beta`、單指滑動旋轉、WebAudio 演奏與踢館連結。

## 統計、搜尋驗證及索引狀態
- `site.js` 已配置 GoatCounter `/echo-ring/`（僅公開正式站生效，離線與本機不送出）。

## 已測項目與結果、實機待測項目
- `node --test tools/verify.mjs`：全部通過（18/18 PASS）。
- Node 物理與確定性驗證（反射、角度正規化、缺口／金弧判定、種子確定性、踢館編解碼、長時間模擬無 NaN）：全部通過。
- 無頭瀏覽器煙霧測試（`1280×800` 與 `390×844` 零水平溢出、`0 console.error`、互動流程）：已驗證。
- 實機待測：iOS Safari / Android Chrome 真機觸控手感與 WebAudio 延遲微調。

## 已知限制與下一步
- 目前為 `v001 · Beta` 試玩版；後續可視玩家回饋微調收縮曲線、增加更多旋律包或無盡連擊視覺特效。
