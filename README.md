# 居家空間規劃（room-planner）

自己家用的室內設計網頁工具：2D 平面配置、3D 預覽與室內漫遊、估價、風格配色，還能請 AI 幫忙設計。整個程式就是一個 `index.html`，手機和電腦都能直接開，不用安裝。

**線上使用**：https://bigjasonbigbig.github.io/room-planner/（iPhone 用 Safari 打開 →「分享」→「加入主畫面」，就會有 App 圖示，打開是全螢幕）

<img src="icons/icon-512.png" width="96" alt="App 圖示">

![2D 平面配置](docs/screenshot-2d.jpg)
![3D 鳥瞰預覽](docs/screenshot-3d.jpg)
![幫我設計：3 個方案與設計檢查](docs/screenshot-ds.jpg)

## 主要功能

- **2D 平面**：拖曳家具、拉控制點改尺寸、自由旋轉；畫隔間牆，門窗放上去會自動開洞；顯示距離標註與碰撞警示
- **平面圖與 CAD**：放建商圖、照片或 PDF 當底圖並校正比例；匯入 DXF 自動辨識雙線牆；匯出 DXF（R12，分圖層）
- **3D**：寫實材質、鳥瞰／俯視／室內漫遊（有碰撞）、剖切、點選看資訊、材質標註、線稿、模擬圖與簡報頁
- **家具庫**：125 種、14 類，另有「我的家具」：AI 生成家具（描述 → 3D）、匯入 GLB 模型；整個空間可匯出 GLB
- **材質**：地板（含磚尺寸、填縫色、自訂圖片）、牆面下段、5 種天花、5 種風格
- **✨ 幫我設計**：先在小平面圖設定大門、門窗（外牆或隔間牆都可以）和固定用途分區（臥室、廚房、衛浴、陽台…），或選「整間住宅」依大門位置自動由公到私分區，再選風格、預算與需求，一鍵產生 3 個方案（不滿意可以換一批，或清空房間重新設計）；或把設計指令交給 Claude，再把回覆貼回來套用
- **設計規則庫**：25 條附出處的設計準則（走道、沙發茶几電視距離、床邊與衣櫃前空間、餐桌拉椅、常見禁忌、配色），用來替方案評分，也能檢查目前的設計
- **估價**：地板、天花、隔間、油漆、家具、工資雜項，單價都可以改
- **復原／重做**：Ctrl+Z、Ctrl+Y（或 Ctrl+Shift+Z）

## 資料存在哪裡

- 設計自動存在瀏覽器（localStorage）；平面圖底圖、DXF、地板圖片與 GLB 模型存在 IndexedDB
- 換電腦或備份：「匯出／匯入」→「下載專案檔」，自訂家具與模型會一起打包

## 開發方式

網站用的是根目錄的 **`index.html`**（單一檔案，免安裝）。它是由 `src/` 底下的原始碼**合併產生**的，修改時請改 `src/`，再重新產生：

```
python build.py          # 或 node build.js，Windows 也可以直接雙擊 build.bat
python build.py --check  # 只檢查 index.html 是不是最新的
```

| 檔案 | 內容 |
|---|---|
| `icons/`、`manifest.webmanifest` | App 圖示（iPhone 主畫面、Android、瀏覽器分頁）與安裝設定，原始圖是 `icons/icon.svg` |
| `src/index.html` | 頁面外殼（版面、對話框），裡面的 `/*@@CSS@@*/`、`/*@@JS@@*/` 會被換成下面的內容 |
| `src/css/app.css` | 所有樣式 |
| `src/js/01-catalog.js` | 家具庫、分類、地板／天花／風格資料 |
| `src/js/02-state.js` | 設計資料、存檔、復原／重做、共用小工具 |
| `src/js/03-plan-symbols.js` | 2D 平面符號與圖庫縮圖 |
| `src/js/04-library.js` | 左側圖庫（搜尋、拖曳、加入） |
| `src/js/05-plan-2d.js` | 2D 平面圖：繪製、選取、拖拉、畫牆、縮放 |
| `src/js/06-inspector.js` | 右側面板：物件屬性、房間設定、風格、估價 |
| `src/js/07-3d-materials.js` | 3D 貼圖與材質 |
| `src/js/08-3d-furniture.js` | 每種家具的 3D 造型 |
| `src/js/09-3d-scene.js` | 3D 場景、鏡頭、漫遊、重建 |
| `src/js/10-floorplan-dxf.js` | 平面圖底圖、比例校正、DXF 匯入／匯出 |
| `src/js/11-custom-furniture.js` | 我的家具：AI 生成、GLB 匯入、整個空間匯出 GLB |
| `src/js/12-surfaces-walk.js` | 地磚、牆面下段、漫遊碰撞、點選資訊、剖切 |
| `src/js/13-design-rules.js` | 設計規則庫與設計檢查 |
| `src/js/14-designer.js` | ✨ 幫我設計（自動配置、請 Claude 設計） |
| `src/js/14a-designer-setup.js` | 幫我設計的基本設定：大門、門窗（含隔間牆）、固定用途分區，以及廚房／衛浴／玄關／陽台配置 |
| `src/js/15-presentation.js` | 材質標註、線稿、模擬圖、簡報 |
| `src/js/16-mobile.js` | 手機版面板與手勢 |
| `src/js/17-main.js` | 啟動與全域事件 |

- JS 檔依檔名順序串在同一個 `<script>` 裡，彼此共用變數，不需要 import／export；新增檔案時用編號控制先後。
- 排版用 Prettier（設定在 `.prettierrc.json`），可以用 `npx prettier --write "src/**/*.{js,css}"` 整理。
- 使用 three.js r128；GLTFLoader／GLTFExporter 與 pdf.js 只在用到時才從 CDN 載入。
- 版本紀錄與開發筆記請看 [session-notes.md](session-notes.md)。
