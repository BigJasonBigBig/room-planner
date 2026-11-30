# 給 AI 協作者的說明

- 部署檔是根目錄 `index.html`，由 `src/` 合併產生；**只改 `src/`**，改完執行 `python build.py`（或 `node build.js`），再把 `src/` 和 `index.html` 一起提交。
- `src/js/*.js` 依檔名順序串在同一個 `<script>`（外層有一個 `{ }` 區塊），共用作用域；不要加 `import`／`export`，也不要在檔案最外層加 `{ }`。
- 排版：Prettier（`.prettierrc.json`，printWidth 120、單引號）。
- 資料：設計存在 `localStorage['room-planner-v1']`；大型資料（底圖、DXF 線條、地板圖片）和 GLB 存在 IndexedDB；`migrate()` 負責舊存檔相容，新增欄位要給預設值。
- 文字介面一律繁體中文；使用者會在手機（寬 390px）和桌機使用，兩種都要能操作。
- 提交訊息格式：`v版本: 重點`，例如 `v5.5: 原始碼分檔與打包腳本`；版本紀錄寫在 `session-notes.md`。
