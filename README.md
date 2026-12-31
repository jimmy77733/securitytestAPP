# iPAS 題庫練習平台

專為高效學習設計的題庫練習平台，平衡「模擬考試的壓力感」與「練習模式的學習效率」。

> **非官方聲明**：本專案為非官方的練習工具，與經濟部產業發展署、財團法人工業技術研究院無合作或授權關係。試題來源為 iPAS 官方公告試題；考試規定、場次與簡章內容以 iPAS 官網公告為準。

## 題包下載（供 App／第三方工具取用）

題包以 GitHub Release `packs-v1.0.0` 發布，包含：

- `manifest.json`：題包清單與版本資訊（入口，固定網址如下）
- `question-packs.zip`：各梯次題包 JSON
- `images.zip`：題目／題組附圖

題包入口（永遠指向最新版 manifest）：

```
https://github.com/jimmy77733/securitytestAPP/releases/latest/download/manifest.json
```

取用流程：先下載 `manifest.json` 確認版本與檔案清單，再依清單下載 `question-packs.zip` 與 `images.zip`。

## 題庫（共 3,060 題）

題目來自 **iPAS 官方公告試題**（官方學習資源：[AI 應用規劃師](https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources)、[資訊安全工程師](https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources)），及格門檻為 **70 分**。

> 來源註記（2026-12-31 新增梯次）：官方試題 PDF 的二進位下載在本次擷取環境被官方站台阻擋（連線無回應），因此來源 PDF 原檔未入庫。其中 AI 科目 1／3 的 115-1 梯次已取得官方 PDF 全文並逐題核對答案；其餘新梯次（資安中級 115-1／115-2、AI 114-2／115-2）以公開考古題轉錄站與讀書會筆記交叉核對，資安 115-2 已與官方答案表逐題一致（78/80 原一致、2 題已更正），資安 115-1 答案為第三方推定、信心較低。資安 115-2 防護第 18 題的附圖二「八項應變動作清單」尚未取得，題幹已註明。解析皆為自寫，未抄第三方解析。
>
> AI 初級來源註記（2026-12-31 新增）：114-4～115-4 五梯次兩科共 500 題，官方學習資源頁皆有公告試題 PDF，但官方站二進位下載在擷取環境被阻擋（連線無回應），未取得官方 PDF 原檔、未做官方逐題驗證。114-4～115-3 以 mepopedia 與 Enhydra Lab School 兩家第三方轉錄交叉核對（8 卷答案逐題一致），部分梯次另以 ipas.tw 抽查；115-4 以 AITerms.tw 完整轉錄為主、阿摩線上測驗搜尋片段抽樣核對，屬第三方轉錄未直接驗證。依轉錄內容未見圖表題與題組題，未新增圖片。解析皆為自寫。

| 題庫代碼 | 題庫 | 題數 | 來源梯次 | 模考規格 |
|----------|------|------|----------|----------|
| `primary` | 資訊安全工程師初級（管理概論／技術概論） | 1,300 | 108-2～114-2 | 50 題／75 分鐘 |
| `intermediate` | 資訊安全工程師中級（規劃實務／防護實務） | 960 | 108-1～115-2 | 每科 40 題／90 分鐘 |
| `ai_primary1` | AI 應用規劃師初級科目 1 人工智慧基礎概論 | 250 | 114-4～115-4 | 50 題／75 分鐘 |
| `ai_primary2` | AI 應用規劃師初級科目 2 生成式AI應用與規劃 | 250 | 114-4～115-4 | 50 題／75 分鐘 |
| `ai1` | AI 應用規劃師中級科目 1 人工智慧技術應用與規劃 | 150 | 114-2～115-2 | 50 題／90 分鐘 |
| `ai3` | AI 應用規劃師中級科目 3 機器學習技術與應用 | 150 | 114-2～115-2 | 50 題／90 分鐘 |

首頁有目標考試倒數卡片（倒數至使用者自訂的目標考試日期，範例場次見 `src/data/bankMeta.ts` 的 `EXAM_SESSIONS`），並顯示各題庫題數與最近一次成績。

## 功能特色

### 1. 使用者管理
- 多帳號切換：支援新增、刪除及名稱修改
- 個人化紀錄：每個使用者獨立的測試紀錄、收藏題目及設定

### 2. 測驗模式
- **模擬考試**：倒數計時、時間到自動交卷；填答過程中不顯示對錯，可跳題與修改，交卷後統一結算。整卷用官方規格分鐘數（見上表），隨機練習依題數比例換算。
- **即時檢誤**：不倒數，只顯示已用時間；選取答案後立即給予視覺反饋與解析，幫助立即導正觀念。

### 3. 出題方式與篩選
- **整卷作答**：選定梯次與科目（資安中級分規劃／防護、初級分管理／技術；AI 初級科目 1／2、中級科目 1／3 本身即單科），整份試卷照題號順序作答
- **隨機練習**：在所選梯次／科目範圍（可不限制）內隨機抽題，可指定題數
- 作答頁有固定進度列（第幾題／共幾題、已作答數、計時）與題號導航，可跳題並標記未答清單

### 4. 題型支援
- **單選題**：圓形按鈕，點擊新選項自動取消舊選項
- **多選題**：方型按鈕，支援多選，檢查答案集合是否完全一致
- **題組題**：可設題組情境與多張題組圖片，作答時顯示「顯示題組題目」按鈕，以彈出視窗查看題組內容與題組圖片
- **程式碼題**：題目／選項／解析中的程式碼以三個反引號圍欄（```python … ```）標記，作答頁以等寬程式區塊呈現，保留縮排並可橫向捲動；表格文字行同樣以等寬區塊呈現

### 5. 測試紀錄與成績
- 大尺寸成績顯示、及格狀態、答題耗時及正確率
- 篩選檢閱：全部 / 正確 / 錯誤切換
- 歷史清單：記錄模式類型、得分、日期，可回溯查看詳情

### 6. 閱讀模式
- 列表式呈現所有題目與答案解析
- 收藏機制：每題可收藏，獨立分頁查看
- 可依六個題庫（資安初級／資安中級／AI 初級科目 1／AI 初級科目 2／AI 科目 1／AI 科目 3）切換，另有收藏分頁

### 7. 題庫管理（匯入 / 匯出）
- **匯入**：從 JSON 檔案匯入題目至指定題庫
- **匯出**：將目前題庫匯出為 JSON 備份或分享
- 題目格式與驗證、載入步驟請見 [題庫匯入指南.md](./題庫匯入指南.md)

### 8. 無題目提醒
- 若尚未匯入題目即點擊「開始測驗」，會提示「尚未匯入題目，請先新增或匯入題目後再開始測驗。」

### 9. 同步建置
- 首頁右上角提供**同步建置**按鈕（重新整理圖示）。在**開發模式**（`npm run dev`）、**獨立伺服器**（`npm run start:standalone`）或**執行檔**（`題庫平台.exe`）環境下，點擊後會於伺服器端執行 `npm run build`，完成後提示重新整理頁面以載入最新版本。開發時也可用來快速產出 `dist/` 而不必手動下指令。

### 10. 可攜式執行檔（Windows / macOS）
- **Windows**：可建置為單一執行檔 `題庫平台.exe`，與 `dist/`、`public/` 同資料夾即可在未安裝 Node.js 的電腦上執行。
- **macOS（Macbook）**：可建置為 Mac 執行檔（Intel 與 Apple Silicon 各一），同樣與 `dist/`、`public/` 同資料夾即可執行；詳見下方「打包成執行檔」一節。

## 技術棧

- **前端**：React 18 + TypeScript
- **狀態管理**：Zustand
- **路由**：React Router v6
- **動畫**：Framer Motion
- **圖標**：Lucide React
- **建置**：Vite

## 安裝與執行

### 安裝依賴

```bash
npm install
```

### 開發模式

```bash
npm run dev
```

### 建置生產版本

```bash
npm run build
```

### 預覽生產版本

```bash
npm run preview
```

### 打包成執行檔（可攜式發佈）

專案可建置為 **Windows** 或 **macOS（Macbook）** 可攜式執行檔，只要把執行檔與必要檔案放在同一資料夾，即可在未安裝 Node.js 的電腦上執行。

1. **安裝依賴**（[pkg](https://www.npmjs.com/package/pkg) 已列在 `devDependencies`）：

   ```bash
   npm install
   ```

2. **建置 Windows 版**（於 Windows 或任何平台皆可建置）：

   ```bash
   npm run pack:full
   ```

   - `pack`：建置前端並用 pkg 產生 `dist-portable/題庫平台.exe`，並套用隱藏主控台
   - `pack:full`：建置 Windows 執行檔後，再將 `dist/` 與 `public/` 複製到 `dist-portable/`，形成完整可攜包

3. **建置 macOS 版**（**請在 Mac 上執行**，pkg 無法在 Windows 上穩定產出 macOS 執行檔）：

   ```bash
   npm run pack:full:mac
   ```

   - `pack:mac`：建置前端並用 pkg 產生 Mac 執行檔（Intel：`題庫平台-macos-x64`、Apple Silicon：`題庫平台-macos-arm64`）
   - `pack:full:mac`：建置 Mac 執行檔後，再將 `dist/` 與 `public/` 複製到 `dist-portable/`，形成完整可攜包  
   - 若在 **Windows** 執行 `pack:full:mac` 會出現 `Error: spawn UNKNOWN`，屬 pkg 交叉編譯限制，請改在 Mac 上執行此指令。

4. **發佈資料夾結構**（整個 `dist-portable` 資料夾即為可攜包）：

   **Windows 可攜包**（執行 `pack:full` 後）：
   ```
   dist-portable/
   ├── 題庫平台.exe    # 雙擊執行，會自動開啟瀏覽器（不顯示主控台）
   ├── dist/
   └── public/
       └── question-images/
   ```

   **macOS 可攜包**（執行 `pack:full:mac` 後）：
   ```
   dist-portable/
   ├── 題庫平台-macos-x64     # Intel Mac 使用
   ├── 題庫平台-macos-arm64   # Apple Silicon（M1/M2/M3）使用
   ├── dist/
   └── public/
       └── question-images/
   ```

5. **使用方式**：
   - **Windows**：將 `dist-portable` 整個資料夾複製到任意位置，在該資料夾內雙擊 `題庫平台.exe`，程式會啟動本機伺服器並自動開啟瀏覽器至 `http://localhost:4173`。關閉程式請從工作管理員結束「題庫平台.exe」。
   - **macOS**：將 `dist-portable` 整個資料夾複製到 Mac，在終端機進入該資料夾後執行：
     - **Apple Silicon（M1/M2/M3）**：`./題庫平台-macos-arm64`
     - **Intel**：`./題庫平台-macos-x64`  
     首次執行前請先賦予執行權限：`chmod +x 題庫平台-macos-arm64`（或 `題庫平台-macos-x64`）。程式會啟動本機伺服器並自動開啟瀏覽器至 `http://localhost:4173`。於終端機按 `Ctrl+C` 可停止伺服器。

6. **僅用 Node 執行（不打包）**：若已建置過 `dist`，可直接用獨立伺服器啟動，行為與執行檔相同：

   ```bash
   npm run build
   npm run start:standalone
   ```

   環境變數：`PORT` 可指定埠號（預設 4173）；`OPEN_BROWSER=0` 可關閉自動開瀏覽器。

**關於「單一程式檔案」**：目前做法是「一個執行檔 + 同資料夾的 `dist`、`public`」，整包以一個資料夾形式發佈。若需要真正單一檔案內嵌前端與圖片，可考慮使用 Electron 或 Tauri 將整個應用包成桌面程式。

#### 執行檔用途與更新方式（Windows / macOS 共用）

- **用途**：執行檔會啟動本機 HTTP 伺服器，並（可選）自動開啟預設瀏覽器連到 `http://localhost:4173`。實際操作介面在瀏覽器內，執行檔只負責提供網頁與 API，不內建視窗程式。
- **更新內容**：執行檔**不會**把前端或題庫包進執行檔，每次執行都是從「與執行檔同一個資料夾」讀取 `dist/`、`public/`。因此只要在該資料夾內替換成新的 `dist`、`public`（例如重新建置後覆蓋），下次執行同一個執行檔就會使用新內容。
- **資料儲存**：使用者帳號、測驗紀錄、收藏等皆儲存在**本機瀏覽器的 localStorage**，不會上傳到遠端。同一台電腦、同一瀏覽器會保留資料；換電腦或換瀏覽器則是另一份本機資料。

## 題庫資料與驗證

內建題庫 JSON 放在 `src/data/banks/`，依梯次分檔（例：`q_ai1_115-1.json`、`q_intermediate_115-2.json`），格式為題目陣列或 `{ description, questionGroups, questions }` 物件；啟動時由 `src/data/questionBanks.ts` 依 `questionBank` 欄位載入六庫。題目圖片放在 `public/question-images/{題目id}.png`，並以同目錄 `manifest.json` 列清單；題組圖片用 `questionGroups[].imageIds` 對應。

修改題庫後請跑驗證（檢查題數、id 唯一、選項與答案、解析／梯次／科目、題組對應與圖片檔存在）：

```bash
npm run validate-banks
```

應用內也可在首頁「題庫管理」透過 JSON 檔案匯入題目（`questionBank` 須為 `primary` / `intermediate` / `ai_primary1` / `ai_primary2` / `ai1` / `ai3` 或自訂代碼，且須與目標題庫一致），或依梯次／科目匯出目前題庫。

題目格式範例與欄位說明請見 [題庫匯入指南.md](./題庫匯入指南.md)。初階題目可依科目在 id 尾號前加 `_m_`（資訊安全管理概論）或 `_s_`（資訊安全技術概論）以區分題目圖片；題組題格式見 [題庫匯入說明.md](./題庫匯入說明.md) 與 `src/data/questionGroupFormatSample.json`。  
應用內也可在首頁「題庫管理」透過 JSON 檔案匯入題目，或匯出目前題庫。

## 專案結構

```
src/
├── components/       # 共用組件
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── OptionButton.tsx
│   ├── QuestionBankSelector.tsx
│   └── ImportExportPanel.tsx
├── pages/           # 頁面
│   ├── UserSelection.tsx
│   ├── Home.tsx
│   ├── TestSetup.tsx
│   ├── Test.tsx
│   ├── Result.tsx
│   ├── Reading.tsx
│   └── Records.tsx
├── store/           # 狀態（Zustand）
│   ├── userStore.ts
│   ├── bankStore.ts
│   ├── questionStore.ts
│   ├── testStore.ts
│   └── favoriteStore.ts
├── types/           # TypeScript 類型
│   └── index.ts
├── utils/           # 工具
│   ├── importExport.ts   # 匯入 / 匯出題庫
│   ├── questionLoader.ts  # 題庫載入
│   ├── questionUtils.ts
│   └── initApp.ts
├── data/            # 題庫載入碼（由腳本生成）
│   └── questionBanks.ts
└── styles/
    └── globals.css
```

## 設計特色

- 明亮專注學習風：深青主色＋暖灰底，CSS 變數管理淺／深兩主題
- 正確為綠、錯誤為紅，未作答以警示色標記；題幹大字體、手機版可用
- 正確 / 錯誤即時視覺反饋，題目切換平滑動畫

## 開發注意事項

1. **資料持久化**：使用 Zustand 的 persist 中間件，資料儲存在 localStorage
2. **題庫格式**：含複選題，需正確設定 `type` 與 `correctAnswers`；改完跑 `npm run validate-banks`
3. **題目梯次**：題目帶 `year` 欄位（例：`115-1`），測驗時可依梯次篩選或整卷作答

## 授權

MIT License
