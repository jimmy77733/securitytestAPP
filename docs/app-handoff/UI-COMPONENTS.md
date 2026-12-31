# UI-COMPONENTS — 「塗卡練習室」畫面組件拆包（供 SwiftUI 移植）

> 品牌視覺語言（Jimmy 2026-12-31 定版）：**記事本＋2B 鉛筆**，建立在現行網頁版牛皮紙「塗卡與批改」基礎上。
> - **記事本**：活頁紙（米白試卷紙面）、裝訂孔、紅色邊欄線、橫線、索引標籤（科目色凸出紙緣）、紙膠帶貼角、迴紋針、撕曆倒數。
> - **2B 鉛筆**：鉛筆塗卡（泡泡填墨、石墨灰黑）、筆屑與橡皮擦桌面裝飾、螢光筆劃記、**紅筆批改**（圈／斜線／手寫批註／印章判定）。
> - 桌面＝牛皮紙（程序化紋理：紙漿雲紋＋纖維絲＋細噪點＋暗角檯燈光暈）；深色＝「夜讀牛皮紙」（深棕紙面＋檯燈光，不是淺色反色）。
>
> 本文件數值皆 2026-12-31 實查現行程式：`src/styles/globals.css`（token）、`src/components/desk/desk.css`（720 行）＋各 desk 組件 props、`src/pages/*.tsx/css`。無 Tailwind（純 CSS 變數＋手寫 CSS），移植時 token 直接搬進 SwiftUI `DesignTokens`。

## 1. Design Tokens（實查 globals.css）

### 1.1 色票

| Token | 淺色（牛皮紙） | 深色（夜讀牛皮紙） | 用途 |
|---|---|---|---|
| `--paper` | `#c8a165` | `#26180e` | 牛皮紙桌面底色 |
| `--sheet` | `#fdfbf4` | `#38281c` | 活頁試卷紙面 |
| `--sheet-deep` | `#f3ecdc` | `#2e2015` | 內嵌紙面／次級底 |
| `--sheet-edge` | `#ddd0b4` | `#523d29` | 紙邊／分隔線 |
| `--desk-ink` / `--desk-ink-2` | `#2b1d0e` / `#4a3419` | `#f3e6cf` / `#d8bf9c` | 直接坐在桌面上的標題字 |
| `--ink` / `--ink-2` / `--ink-3` | `#1b2430` / `#5a6472` / `#8a93a1` | `#f5ecdb` / `#d3bd9f` / `#a68d6e` | 紙面主字／次字／弱字 |
| `--highlighter` / `-soft` | `#ffd23f` / `#fff0b8` | `#ffd23f` / `#4a3d16` | 螢光筆劃記、選中底、focus 環 |
| `--redpen` / `-soft` | `#d9381e` / `#fbe3dc` | `#ff7a5c` / `#47241b` | 紅筆批改、答錯、交卷鈕描邊 |
| `--stamp-pass` / `-soft` | `#0e7c5b` / `#ddf0e6` | `#4cc79a` / `#1d3a2c` | 印泥綠：答對、及格印章 |
| `--margin-line` | `#e8a49a` | `#7a453c` | 活頁紙紅邊欄線 |
| `--code-bg` / `--code-ink` | `#17202b` / `#e8edf2` | `#17110c` / `#e8edf2` | 程式碼區塊 |
| `--subj-security` | `#0f766e` | `#2dd4bf` | 科目色：資安中級 |
| `--subj-ai1` | `#c2610c` | `#f59e0b` | 科目色：AI 科目 1 |
| `--subj-ai3` | `#9d2c5a` | `#f472b6` | 科目色：AI 科目 3 |
| `--subj-basic` | `#5a6472` | `#d3bd9f` | 科目色：資安初級 |
| `--dock-bg` / `--dock-ink` | `rgb(43 29 14 / .93)` / `#f6ecd8` | `rgb(20 13 8 / .9)` / `#f3e6cf` | 浮動底欄墨色玻璃膠囊 |
| `--glass-bg` | `rgb(250 240 220 / .88)` | `rgb(42 28 16 / .84)` | 考試頂欄玻璃條 |

科目色只作索引標籤／小標，不作大面積底色（`subjectColor.ts` 註解明定）。AI 初級新增兩科需補 `--subj-ai-p1`／`--subj-ai-p2`（建議與 ai1／ai3 同色系降飽和，定版前截圖給 Jimmy 選）。
紙面漸層 `--sheet-grad`：`linear-gradient(178deg, #fffdf7, #fdfbf4 55%, #f8f2e2 130%)`（深色 `#40301f→#38281c→#312216`）。
牛皮紙紋理：桌面層專用（雲紋 radial-gradient 多層＋320px SVG feTurbulence 平鋪：纖維絲 baseFrequency `0.006 0.32`、噪點 `0.9`；`--noise-opacity` 淺 0.028／深 0.04，`--watermark-opacity` 0.035／0.05）。**試卷紙面不透明、不沾紋理**——SwiftUI 移植時桌面背景與紙面分兩層，紋理只出現在露出的桌面。

### 1.2 字體層級

| 用途 | 字體（--font-*） | SwiftUI 對應 |
|---|---|---|
| 標題／印章 `--font-display` | Noto Serif TC, Songti TC, PMingLiU, serif | `.serif` design（Songti TC） |
| 內文 `--font-body` | Noto Sans TC, -apple-system, PingFang TC | 系統字 PingFang TC |
| 數字／題號 `--font-mono` | ui-monospace, SF Mono（tabular-nums） | `.monospaced`＋`monospacedDigit()` |
| 紅筆批註 `--font-hand` | DFKai-SB, KaiTi, STKaiti, BiauKai（楷體，不外連字體） | 楷體 fallback；無則 serif italic 近似 |

字級（實查 desk.css／pages）：頁標題 clamp 26–30px bold serif；章節標題 17px bold（左 3px 豎線）；題幹／選項 16px、行高 1.6；內文 15–16px；次要 14px；標籤 11px bold letter-spacing 0.12em uppercase（`.label-tag`）；泡泡字母 14px mono bold；倒數天數 64–80px。App 需支援 Dynamic Type，字級以 pt 對應、行高比例不變。

### 1.3 間距／圓角／陰影

- 間距：`--spacing-xs 4 / sm 8 / md 16 / lg 24 / xl 32 / 2xl 48`（pt 同值）。
- 圓角：`--radius-sm 6 / md 8 / lg 10 / xl 24 / pill 999`。紙面本身近直角（活頁紙），BottomSheet 上圓角 24，泡泡圓形（單選）／7px 方角（多選），塗卡板格 6px。
- 邊欄：`--margin-col 36px`（≥768px 時 48px），紙面左內距 52px（≥768 時 68px）、右 20px（≥768 時 32px）——題號與批改符號住在紅邊欄線左側，內文在線右。
- 陰影 `--shadow-sheet`（四層柔影＋接觸影，棕色系 `rgb(59 36 12 / .22~.48)`；hover 版更深）；`--shadow-dock: 0 12px 30px -10px rgb(43 29 14 / .6)`。SwiftUI 以兩層 shadow 近似（接觸影小半徑＋環境影大半徑），顏色用棕黑不用純黑。

## 2. 動畫規格（實查）

緩動 token：`--ease-out: cubic-bezier(0.22,1,0.36,1)`、`--ease-spring: cubic-bezier(0.34,1.4,0.64,1)`、`--ease-press: cubic-bezier(0.34,1.56,0.64,1)`；時長 token fast 150ms／normal 260ms／slow 380ms。

| 動畫 | 時長／緩動 | 細節 |
|---|---|---|
| 泡泡填墨（2B 鉛筆塗卡） | **180ms ease-out** | `.dk-bubble-fill` scale 0→1（inset 2px）；列底色螢光劃記掃過 260ms（background-size 0→100%×55%）；字母色 150ms |
| 按壓回饋 | 90ms ease-out | 列／按鈕 transform scale 0.98 |
| 答錯 shake | **360ms ease-out** | `shake-x`：0→-6→5→-3→2→0px；紅筆斜線描繪 `dk-draw` 300ms |
| 答對紅筆圈 | 420ms ease-out | SVG ellipse stroke-dashoffset 描繪；列入場 `note-in` 320ms（淡入＋上移 8px） |
| 印章蓋下 | **380ms cubic-bezier(0.2,1.4,0.36,1) both** | `stamp-in`：rotate -8°、scale 1.6→1、opacity 0→1；紙面隨後 `sheet-thud` 380ms（delay 350ms，下沉 2px） |
| 標記旗 pop | 220ms ease-spring | scale 0.4→1 |
| 當前題點 pulse | 1.6s ease-in-out infinite | scale 1↔1.15 |
| BottomSheet | 200ms（framer-motion） | 遮罩淡入＋面板上滑；上圓角 24、拖曳把手 |
| 及格紙屑 | 1.2s ease-in both | `confetti-fall` 下落 180px 旋轉 340° 淡出（結果頁及格時） |
| 計時圓環 | stroke-dashoffset 500ms linear | 考場時鐘圓環 |
| 解析展開 | note-in 240ms（delay 120ms） | 即時檢誤答後解析入場 |

**Reduced Motion**：全域降級——動畫時長壓到 0.01ms、transition 120ms（`prefers-reduced-motion`）。SwiftUI 對應 `accessibilityReduceMotion`，印章改淡入、shake 取消。

## 3. 現行 desk 組件 → SwiftUI View 映射（逐一）

來源 `src/components/desk/`（12 檔＋desk.css＋subjectColor.ts）。組件化原則：一個 View 一檔、props 即 SwiftUI init 參數、狀態上提。

| 現行組件 | Props（實查） | 建議 SwiftUI View | 備註 |
|---|---|---|---|
| `PaperSheet` | children, tab{label,color}, watermark, tape('tl'\|'tr'), binding(預設開), onClick | `NotebookSheet` | 活頁紙容器：紅邊欄＋裝訂孔＋索引標籤＋水印＋紙膠帶；全 App 紙面基底 |
| `Perforation` / `SectionHead` / `IndexTabButton` | label / title+color+right / — | `PerforationLine` / `SectionHead` / `IndexTabButton` | 撕線分隔、章節標、索引標籤按鈕（min-height 48） |
| `BubbleOption` | optionId, text, state(idle/selected/correct/wrong/revealed-correct), type, disabled, readOnly, onClick | `BubbleOptionRow` | 塗卡列：36px 泡泡框（泡泡 30px、邊 1.5px）、min-height 56、padding 14/10/14/2；readOnly 供結果／閱讀 |
| `AnswerSheetDots` | states[], currentIndex, flagged, groupIndexes, groupColor, onJump, variant(compact/board/map), showFilter | `AnswerSheetDots` | 塗卡點陣三變體共用；board 格 40×44 附題號、可「只看未答」；狀態 empty/filled/correct/wrong/unanswered |
| `ExamTopBar` | subjectLabel, subjectColor, modeLabel, dotStates, currentIndex, flagged, groupIndexes, onJump, onExpandDots, remainingSec, elapsedSec, timeLimitSec, onSubmit, onLeave | `ExamTopBar` | sticky 玻璃條：科目標籤＋模式／點陣／考場時鐘圓環＋紅描邊交卷；手機點陣獨立第二列 |
| `AttachmentPaper`＋`MarginNote` | groupKey, rangeLabel, subjectColor | `AttachmentPaper` | 題組附件紙：迴紋針標籤＋可收合、情境文字＋圖片完整呈現不藏 modal；缺圖顯示錯誤列 |
| `ExamSheet` | session, questionCount, subjectCount, latestRecord, historyScores, onStart | `ExamCoverSheet` | 首頁試卷封面：疊放紙面＋右緣索引標籤＋及格線刻度尺 |
| `ScoreRuler` | latest, history[], compact | `ScoreRuler` | 0–100 軸、70 紅筆豎線、最近墨點、歷次淡點；取代圓環／長條圖 |
| `StampBadge` | text, subText, tone(pass/fail/ink), size(lg/sm), animate | `StampBadge` | 雙框 serif 印章、旋轉 -8°；及格判定即印章 |
| `CountdownCalendar` | examDate, caption | `CountdownCalendar` | 撕曆倒數：天數大字＋120 格刻度（實心＝剩餘天數）＋紙膠帶＋手寫批註；全站只首頁一次 |
| `FloatingDock`＋`ExamActionBar` | （dock 無 props，吃路由＋主題）／作答操作列 | `FloatingDock` / `ExamActionBar` | 墨色膠囊底欄：首頁／閱讀／紀錄／收藏＋主題切換，螢光黃選中指示器滑動；作答頁不顯示 dock、改操作列（上一題／標記／下一題） |
| `BottomSheet` | open, title, onClose, children | 系統 `.sheet`＋自訂把手 | 交卷／離開確認與選擇器共用；Esc 關閉→下滑關閉 |
| `DeskDecor`：TapeStrip / PaperClipDecor / HandNote / StampWatermark / BindingHoles / DeskScatter | className / children / text / — | `TapeStrip` / `PaperClip` / `HandNote` / `StampWatermark` / `BindingHoles` / `DeskScatter` | 全部 aria-hidden＋不擋操作；DeskScatter＝桌面散落鉛筆／橡皮擦／筆屑（2B 鉛筆語言主要載體），App 只在首頁／空狀態出現、作答頁收起避免干擾 |

非 desk 但要移植：`RichText`（程式碼圍欄黑底＋行號、表格等寬、螢光劃記）→ `RichTextView`；`QuestionImageModal` → 圖片全螢幕檢視（pinch zoom）；`ImportExportPanel` → 清單匯入匯出（M3 重做為清單管理，見 APP-PLAN）。

## 4. 逐畫面組件樹

路由現況（`src/App.tsx`）：`/` 使用者選擇、`/home` 首頁、`/test-setup/:bank`、`/test/:bank/:mode` 作答、`/result` 結果、`/reading` 閱讀（含收藏）、`/records` 紀錄。App 版拿掉使用者選擇（單機單使用者，見 APP-PLAN §5.7），新增題包管理與設定（現行網頁版無獨立設定頁，主題切換在 dock）。

### 4.1 首頁 Home
```
KraftDesk（牛皮紙桌面＋DeskScatter）
├─ Topline：標題「塗卡練習室」＋label-tag＋主題切換
├─ CountdownCalendar（撕曆，目標考試場次；App 版改使用者自設考試日，見 APP-PLAN §5.5）
├─ ExamCoverSheet × N（每場次／每題庫一張試卷封面：索引標籤、題數、模考規格、ScoreRuler 最近成績）
├─ 題包狀態列（已下載題包數／有新題包提示 → 題包管理）※App 新增
└─ FloatingDock
```
互動：點封面 → 作答設定；成績刻度尺不可點（純資訊）。

### 4.2 作答設定 TestSetup
```
NotebookSheet（科目索引標籤）
├─ 模式選擇：整卷模考 exam／即時檢誤 training（IndexTabButton）
├─ 出題方式：整卷 full（選梯次＋科目）／隨機 random（選範圍＋題數）
├─ 梯次／科目選擇器（BottomSheet 或索引標籤列）
└─ 開始按鈕（顯示題數／計時規格，例「40 題／90 分鐘」）
```

### 4.3 作答 Test
```
ExamTopBar（科目＋模式／AnswerSheetDots compact／時鐘／交卷）
NotebookSheet
├─ 題號（邊欄）＋題幹 RichTextView＋題目附圖
├─ AttachmentPaper（題組題才出現，rangeLabel 例「題組 41–43」）
├─ BubbleOptionRow × 4（state 依模式：exam 只 selected；training 即時 correct/wrong/revealed）
├─ 解析區（training 答後展開：紅筆批註風＋正解說明）
└─ 標記旗按鈕（flag-pop）
ExamActionBar（上一題／點陣展開 board／下一題）
BottomSheet：交卷確認（未答題號清單）／離開確認
```
狀態：currentIndex、answers[題序→選項集合]、flagged Set、remainingSec（exam 倒數自動交卷）／elapsedSec（training）。多選題泡泡方角、集合完全一致才對；單選點新選項自動取消舊選項。

### 4.4 結果 Result
```
Topline＋NotebookSheet（成績單）
├─ StampBadge（及格「通過」印泥綠／未及格紅筆，animate 蓋章＋sheet-thud；及格加紙屑）
├─ 分數大字＋ScoreRuler＋答對題數／用時
├─ AnswerSheetDots variant=map（錯題地圖，點跳檢討）
├─ 錯題清單（BubbleOptionRow readOnly＋解析，可收藏）
└─ 動作：重刷錯題／再考一次／回首頁
```

### 4.5 閱讀 Reading（含收藏）
```
Topline＋篩選列（題庫／科目／梯次／只看收藏）
NotebookSheet 清單：題幹＋選項（螢光劃記正解）＋解析＋收藏愛心
```
收藏即閱讀頁的篩選狀態（dock「收藏」帶 bank=favorites 進同一頁），App 版維持此設計或獨立分頁皆可，組件共用。

### 4.6 紀錄 Records
```
Topline＋NotebookSheet
├─ 科目趨勢（ScoreRuler 歷次散布／正確率，App 版擴充見 APP-PLAN §5.2）
└─ 歷次成績列（日期、科目、模式、分數、印章小徽章）→ 點入結果檢討
```

### 4.7 設定／題包管理（App 新增，網頁版無此頁）
```
NotebookSheet 分節（SectionHead）：外觀／作答／通知／題包管理／清單管理／贊助／關於
題包列：科目索引標籤＋梯次＋題數＋大小＋狀態（未下載／已下載版本／有更新）＋下載/更新/刪除
```
欄位全表見 APP-PLAN §6。

## 5. 響應式規則（實查斷點）

- 內容最大寬：首頁／閱讀 1120、作答 1180（主欄 880＋桌面塗卡板）、紀錄／結果／設定 880，置中。
- 斷點：≥1024 桌面佈局（dock 改頂部置中膠囊、塗卡板右側常駐）；≥768 邊欄加寬（48／68／32）；≤767 手機（點陣獨立列）；≤560／≤430 小手機收 padding。
- App 對應：iPhone 直式為主（單欄、dock 底部、點陣 compact＋展開 board）；iPad／橫向走 ≥1024 佈局（塗卡板側欄）。觸控目標 ≥44pt（泡泡列 56、board 格 40×44、索引標籤 48）。

## 6. App 圖示方向（Jimmy 2026-12-31 定）

記事本紙面＋2B 鉛筆塗卡泡泡：米白活頁紙面（左緣裝訂孔＋紅邊欄線）為底，一支 2B 鉛筆斜放、筆尖正塗滿一個泡泡（石墨填墨），旁邊 2–3 個未塗泡泡與一格紅筆勾；牛皮紙色 `#c8a165` 作外框或桌面露出。1024 母圖、無文字（或只放「2B」鉛筆標示）、小尺寸下泡泡＋鉛筆仍可辨識。深色模式圖示變體用夜讀牛皮紙色。**Jimmy 2026-12-31 17:06 選定 A 記事本＋鉛筆**，並指出筆尖座標偏左下需調整；已修正筆尖落在右下已塗黑泡泡中心（泡泡中心約 (680,691)／1024，筆尖同高、左偏約 15px），定版母圖 `icon-a-final.png`、小尺寸預覽 `preview-a-final.png`（180/120/60px 檢查通過），同目錄 `~/workspace/your_files/ipas-app-icon-20261231/`。修正版待 Jimmy 再次審核確認後寫入 App 資產；深色變體待做。

## 7. 載入動畫規格（Jimmy 2026-12-31 補充）

- **概念**：2B 鉛筆逐格塗卡泡泡——一列 5 個泡泡（A–E 或題號 1–5），鉛筆尖依序移動、逐格填墨（石墨灰黑），最後一格塗完出現紅筆勾，整體淡出進首頁。呼應「塗卡練習室」品牌，載入即預演核心互動。
- **時長**：總長 ≤1.2s（每格填墨 180ms 對齊塗卡動畫、格間移動 60ms、紅筆勾描繪 300ms）；題包下載等長載入改循環版（泡泡填滿後橡皮擦擦除重來），並顯示實際進度文字，不用假進度。
- **緩動**：填墨 ease-out（cubic-bezier(0.22,1,0.36,1)）、鉛筆移動 ease-spring 輕微 overshoot。
- **Reduced Motion**：靜態畫面（鉛筆＋已塗泡泡）＋淡入，不逐格動。
- **SwiftUI 實作**：`Canvas` 或 Shape 組合＋`withAnimation` 逐格驅動；鉛筆以 SF Symbol 自訂路徑或向量圖形繪製（不引外部素材）；Launch Screen 用靜態首格畫面銜接，避免白閃。
- **原型檔**：`~/workspace/your_files/ipas-app-icon-20261231/loading-prototype.html`（2x2 泡泡版，1.6s 循環）。**筆尖座標已修正（2026-12-31）**：原 CSS keyframes 假設筆尖在 SVG 左下角，實際筆尖在 viewBox (29.0,121.0)/150＝(19.33%,80.67%)，導致筆尖偏左下；改為 JS 量測每格泡泡中心、以 transform-origin 釘住筆尖逐格定位，headless Chromium 渲染截圖驗證四格筆尖與泡泡中心誤差 ≤0.1px（截圖 `loading-freeze-0/0.28/0.52/0.76.png`、`loading-reduced.png` 同目錄）。SwiftUI 移植時同理：以泡泡中心座標驅動鉛筆 offset、錨點設在筆尖。原型待 Jimmy 審核。

## 8. 音效設計（Jimmy 2026-12-31 補充）

原則：文具實體聲、短促不擾人；**尊重系統靜音開關**（AVAudioSession `.ambient` 類別，靜音鍵開啟即無聲、不打斷其他音樂）；設定頁可獨立關閉（APP-PLAN §6）。

| 事件 | 檔案名 | 時長 | 觸發時機 | 音量層級 |
|---|---|---|---|---|
| 塗卡鉛筆沙沙 | `bubble_fill.caf` | ~0.18s | 選取選項填墨時 | 低（背景層） |
| 取消塗卡／橡皮擦 | `bubble_erase.caf` | ~0.15s | 改選／清除答案 | 低 |
| 標記旗 | `flag_pop.caf` | ~0.12s | 標記／取消標記 | 低 |
| 翻頁 | `page_turn.caf` | ~0.35s | 切換題目／進出試卷 | 低 |
| 按鈕輕點 | `tap_soft.caf` | ~0.06s | 主要按鈕（開始、下一題） | 極低 |
| 答對紅筆圈 | `redpen_circle.caf` | ~0.4s | 即時檢誤答對（配合 420ms 描繪） | 中 |
| 答錯紅筆斜線 | `redpen_slash.caf` | ~0.3s | 即時檢誤答錯（配合 shake） | 中 |
| 交卷蓋章 | `stamp_thud.caf` | ~0.5s | 結果頁印章落下（380ms 動畫同步） | 中高（全 App 最重一聲） |
| 計時末段提醒 | `timer_warn.caf` | ~0.4s | 剩 5 分鐘（可關，見設定） | 中 |
| 及格紙屑 | `confetti_soft.caf` | ~0.8s | 及格結果頁 | 中 |

- **來源授權安全**：優先自製合成（噪聲濾波做鉛筆沙沙／紙聲、低頻敲擊做蓋章）或 CC0 素材（Freesound CC0、Kenney 等），逐檔記錄出處與授權於 App repo `docs/sound-credits.md`；不用來路不明音效包。
- **格式與預算**：CAF（IMA4／AAC）或 m4a、44.1kHz 單聲道即可；單檔 ≤50KB、全包 ≤500KB，隨 App 打包不下載。
- 同一事件連續觸發（如快速連點選項）要節流：前一聲未播完不重疊堆疊（同 player 重啟）。

## 9. 震動反饋 Haptics（Jimmy 2026-12-31 補充）

| 事件 | API | 強度／類型 | 時機 |
|---|---|---|---|
| 選項塗卡 | `UIImpactFeedbackGenerator` | `.light` | 填墨瞬間（與沙沙聲同步） |
| 改選／取消 | `UIImpactFeedbackGenerator` | `.soft`（iOS 17+） | 橡皮擦聲同步 |
| 標記旗 | `UIImpactFeedbackGenerator` | `.medium` | flag-pop 220ms 起點 |
| 答對 | `UINotificationFeedbackGenerator` | `.success` | 紅筆圈描繪開始 |
| 答錯 | `UINotificationFeedbackGenerator` | `.error` | shake 開始（不連震） |
| 交卷確認按下 | `UIImpactFeedbackGenerator` | `.rigid` | 確認交卷 |
| 印章落下 | Core Haptics 自訂 pattern | 單記重擊＋短餘震（intensity 1.0、sharpness 0.4） | stamp-in 落地幀 |
| 計時末段提醒 | `UINotificationFeedbackGenerator` | `.warning` | 剩 5 分／1 分（可關） |
| 題包下載完成 | `UINotificationFeedbackGenerator` | `.success` | 落地驗證通過 |

- 設定頁獨立開關（預設開）；關閉音效不影響震動、反之亦然。
- **低階裝置降級**：Core Haptics 不支援（`CHHapticEngine.capabilitiesForHardware().supportsHaptics == false`）時退回 UIKit feedback generator；完全無 Taptic Engine 的裝置靜默略過、不報錯。
- 頻率節制：作答連續操作只給 light 級，重震只留給交卷／印章，避免手麻與耗電。

## 10. 視覺反饋總表（與網頁版動畫對齊，數值實查 §2）

| 反饋 | 表現 | 時長／緩動 | Reduced Motion 降級 |
|---|---|---|---|
| 選取塗卡 | 泡泡填墨 scale 0→1＋螢光劃記掃過 | 填墨 180ms ease-out、劃記 260ms | 直接呈現填滿狀態 |
| 答對 | 紅筆圈描繪＋印泥綠泡泡＋解析展開 | 圈 420ms、解析 note-in 240ms（delay 120ms） | 圈直接顯示、解析淡入 |
| 答錯 | shake＋紅筆斜線＋正解泡泡 revealed | shake 360ms、斜線 300ms | 不 shake、斜線直接顯示 |
| 及格印章 | 印章落下（rotate -8°、scale 1.6→1）＋紙面 thud＋紙屑 | 380ms spring 曲線、thud delay 350ms、紙屑 1.2s | 印章淡入、無紙屑 |
| 未及格印章 | 同上紅筆色、無紙屑 | 同上 | 同上 |
| 進度點陣填滿 | 當前題 pulse、已答點填墨、跳題點選回饋 | pulse 1.6s 循環、填墨 180ms | 不 pulse |
| 按鈕按壓態 | scale 0.98 | 90ms ease-out | 保留（短促不暈） |
| 標記旗 | flag-pop scale 0.4→1 | 220ms ease-spring | 直接顯示 |
| 頁面轉場 | 試卷紙面滑入／翻頁感（NavigationStack 自訂 transition） | 260–380ms ease-out | 淡入淡出 120ms |
| BottomSheet | 遮罩淡入＋面板上滑 | 200ms | 淡入 |
| 載入 | 鉛筆逐格塗卡（§7） | ≤1.2s | 靜態＋淡入 |

三通道一致原則：同一事件的視覺、音效、震動同時觸發、強度對應（塗卡＝輕、答對答錯＝中、印章＝重），任一通道被關閉其餘照常。
