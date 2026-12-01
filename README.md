# Wusper Questionnaire

現代黑白平面流線體 UI 的**全站免登入**問卷與投票系統，基於 **Cloudflare Workers + Cloudflare D1** 建置，部署於 [`https://ques.wusper.com`](https://ques.wusper.com)。

## 核心特色

- **現代黑白平面流線體設計**：純粹高對比黑白配色、極簡 1px 線條與圓潤流線卡片，所有項目與操作按鈕皆配置一致的內嵌 SVG 圖示。
- **全站免登入，四步驟快速建立**：進入首頁 `/` 直接啟動建立精靈：
  1. **表單類型**：投票（不批註）／單選（附批註）／多選（可選批註與選數上限）／輸入（短文、長文、數字、Email，可選批註）／複合表單（自由混搭多題與排序）。
  2. **表單設定**：公開結果佔比開關、單人獨立 Cookie 填寫次數限制（`0` 為不限）、專屬結果查看密鑰網址開關，另支援截止時間、總回覆上限、收集暱稱、選項隨機排序、訪問密碼與自訂感謝語。
  3. **表單內容**：直覺式題目建構器、內建快捷範本與一鍵即時預覽。
  4. **發布**：立即產生可複製的專屬表單網址（`/f/<id>`），若啟用結果連結則另提供含隨機密鑰的結果分析網址（`/r/<id>/<token>`）。
- **獨立 Cookie 防重複填寫**：每個表單各自寫入獨立 Cookie（`wq_sub_<formId>`），於前端與 Worker 伺服器端雙重核對單人填寫次數上限。
- **完成頁與結果儀表板**：
  - 填寫完成後依設定即時顯示黑白佔比長條圖，並提供「**建立我的版本**」與「**以此為範本修改**」按鈕。
  - 專屬結果頁支援即時佔比圖表、逐筆回覆與批註搜尋、手動開關收件，以及一鍵匯出 **CSV（含 UTF-8 BOM）** 與 **JSON**。

## 技術架構

- **Runtime**：Cloudflare Workers（ES Modules）
- **Database**：Cloudflare D1（SQLite）
- **Frontend**：零外部框架依賴之單頁應用（Vanilla JS + Inline SVG Icons + Monochrome CSS）

## 本地開發與部署

```bash
# 1. 安裝相依套件
npm install

# 2. 初始化遠端 Cloudflare D1 資料表
npm run db:init

# 3. 本地預覽
npm run dev

# 4. 部署至 Cloudflare Workers
npm run deploy
```

## 授權

[MIT License](./LICENSE)
