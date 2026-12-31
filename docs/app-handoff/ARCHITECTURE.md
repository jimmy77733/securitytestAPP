# ARCHITECTURE — 題庫 App 化整體架構（接手包）

> 依據：《iPAS 題庫 App 化規格》v1.1（2026-12-31 定案）。
> 本文件描述目標架構；「現況」段落為 2026-12-31 實查本 repo 的結果，與目標不同處會明講。
> 資料格式細節見 [DATA-SCHEMA.md](./DATA-SCHEMA.md)，畫面組件見 [UI-COMPONENTS.md](./UI-COMPONENTS.md)，里程碑見 [APP-PLAN.md](./APP-PLAN.md)。

## 0. 決策摘要（2026-12-31 定案，不再重議）

| 項目 | 決定 |
|---|---|
| App 名稱 | **塗卡練習室**（不含 iPAS，2026-12-31 定版；副標「歷屆試題模考練習」方向） |
| 風格 | 記事本（活頁紙／裝訂孔／橫線／索引標籤／紙膠帶）＋2B 鉛筆（塗卡／筆屑／橡皮擦／紅筆批改），牛皮紙「塗卡與批改」基礎上（UI-COMPONENTS） |
| 公開題庫庫 | **沿用本公開題庫 repo**，不新建 repo；接受外部 PR |
| iOS App | **私人 repo**（比照維護者其他私人專案），SwiftUI、離線優先 |
| 產發署函詢 | **不函詢**，附非官方聲明先行（聲明文見 DATA-SCHEMA §9） |
| 擴充 | AI 初級本輪新增，之後淨零碳／營運智慧等持續補充（優先序見 DATA-SCHEMA §8） |
| 獲利 | 核心全免費＋消耗型贊助 IAP NT$30／150，不鎖功能 |
| 營運成本 | 零伺服器：題包走 GitHub Releases，清單分享走系統分享傳檔 |
| 帳號與雲端進度 | 可選 **Sign in with Apple**＋進度同步至使用者 **iCloud 私人資料庫（CloudKit Private Database）**，只同步輕量進度、題包不同步（2026-12-31 17:15 定案，§7）；未登入完整本機模式 |

## 1. 三邊共用一份資料層

```
┌────────────────────────────── 公開題庫 repo（securitytestAPP） ──────────────────────────────┐
│  src/data/banks/q_<bank>_<梯次>.json   ← 題庫源頭（現況：41 檔、3,060 題、129 題組）          │
│  public/question-images/*.png          ← 附圖（現況：53 張入 manifest，6.9MB）                 │
│  public/question-images/manifest.json  ← 圖片索引 {version, generatedAt, imageIds[]}            │
│  scripts/validate-banks.mjs            ← 合併前驗證（npm run validate-banks）                  │
│  GitHub Releases                       ← 題包發布：manifest.json ＋ packs/*.json ＋ images    │
└──────────────┬──────────────────────────────┬──────────────────────────────┬──────────────────┘
               │ build 時打包（現況）          │ 同一份 JSON                │ 執行時下載（目標）
        ┌──────▼───────┐               ┌──────▼───────┐               ┌──────▼───────────────┐
        │ 網頁版        │               │ Muse 空間版 │               │ 私人 iOS App          │
        │ React+Vite   │               │ 同網頁版程式  │               │ SwiftUI + SwiftData   │
        │ zustand persist│             │ 題庫 JSON＋圖 │               │ 題包本機儲存、離線作答 │
        │ localStorage │               │ 約數 MB      │               │ 贊助 IAP NT$30/150    │
        └──────────────┘               └──────────────┘               └──────────────────────┘
```

- **單一真相來源**：題目欄位設計三邊共用同一 schema（DATA-SCHEMA §1），不為 App 另造格式。App 端只是多一層「題包 manifest」做版本與下載管理，題包內容本身就是現行 bank JSON（正規化為物件頂層，見 DATA-SCHEMA §1.1）。
- **網頁版現況**（實查）：React 18.2＋Vite 5＋TypeScript＋react-router-dom 6＋zustand 4（persist 到 localStorage）＋framer-motion 10＋lucide-react。題庫以 `import.meta.glob('./banks/*.json', {eager:true})` 在 build 時全打包（`src/data/questionBanks.ts`），圖片走 `public/question-images/` 靜態檔＋manifest 預載（`src/utils/questionImages.ts`）。無後端 API（`scripts/server.mjs` 只是本機靜態伺服器／打包 exe 用）。
- **空間版**：與網頁版同一份程式與資料，差別只在部署載體；官方 PDF 原檔不進空間。
- **iOS App（目標，尚未開工）**：私人 repo，SwiftUI、iOS 17+、SwiftData 存紀錄／收藏／清單／題包索引，題包 JSON 與圖片存 App 沙盒檔案目錄。作答引擎（整卷／隨機／即時檢誤、計時、70 分判定）邏輯對齊網頁版 `src/data/bankMeta.ts` 與 `src/store/testStore.ts`，不重新發明規則。

## 2. 公開庫 → 題包發布（目標流程）

現況（2026-12-31 M0 完成）：題包已正式發布至 GitHub Releases `packs-v1.0.0`，assets 為 `manifest.json`＋`question-packs.zip`（41 包正規化 JSON）＋`images.zip`（53 張 PNG）；manifest 每包/每圖含 archiveEntry、sizeBytes、SHA-256，App 下載 archives 後驗證解壓。入口：`releases/latest/download/manifest.json`。

### 2.1 發布產物

每次發題包，在 GitHub Releases 開一個 release（tag 例 `packs-2027.01`），附：

| 檔案 | 內容 |
|---|---|
| `manifest.json` | 題包索引（格式見 DATA-SCHEMA §5）：每包版本、科目、梯次、題數、大小、SHA-256、最低 App 版本、下載 URL |
| `packs/q_<bank>_<梯次>.json` | 單梯次題包，內容＝現行 bank JSON 正規化版（物件頂層） |
| `images/<imageId>.png` | 該梯次引用到的附圖（或整批圖片包，見 §2.3） |

- manifest 固定 URL 指向最新 release 的 asset（`releases/latest/download/manifest.json`），App 只需記這一個入口。
- 每個檔案在 manifest 內附 SHA-256 與 byte 大小；App 下載後驗證，不符自動重抓一次，再失敗顯示錯誤、不覆蓋既有可用版本。
- 不用 Cloudflare R2 等付費載點（無 spending limit 風險，已定案）；GitHub Releases 免費且無刷費問題。

### 2.2 版本策略

- **題包版本獨立於 App 版本**：題包版號 `major.minor.patch`，寫在 manifest 每包的 `version`。
  - 新梯次上線＝新增題包（新 pack id），不動舊包。
  - 答案更正／解析修正＝該包 patch +1，manifest `changelog` 寫明改了哪題（題號＋改什麼）。
  - schema 破壞性變更＝major +1，並同步提高 `minAppVersion`；舊 App 看到 major 較新的包只提示更新 App、不下載。
- **manifest 本身**有 `manifestVersion`（格式版號）與 `generatedAt`；App 解析不了新格式時退回本機已下載題包，不崩潰。
- App 啟動（或使用者手動檢查）抓 manifest 比對本機版本：有新包／新版才提示，不強制更新、不背景偷下載大檔。

### 2.3 分包粒度

- 一梯次一包（沿用現行檔名 `q_primary_108-2.json` 等）。使用者只考 AI 中級就不必下載資安初級 1,300 題。
- 圖片：隨題包附該包引用到的圖片清單（manifest 每包 `images[]` 各自帶 SHA-256），App 只抓缺的圖；全庫圖片目前 53 張／6.9MB，題庫 JSON 全庫 2.8MB，整包全下載也約 10MB，分包主要是省流量與更新粒度。
- 已知缺口：舊梯次題組有引用不存在的 PNG（validate 列 legacy 警告，見 DATA-SCHEMA §7），這類包 manifest 標 `imagesComplete: false`，App 顯示「附圖缺失」佔位、不擋作答。

## 3. iOS App 內部架構（目標）

```
App（SwiftUI, iOS 17+）
├─ PackManager      抓 manifest、比對版本、下載/驗 SHA/解壓落地、刪除題包、儲存空間顯示
├─ QuestionStore    已下載題包 → 記憶體題目索引（依 bank/category/year 篩選，對齊網頁版 questionStore）
├─ ExamEngine       整卷/隨機/即時檢誤、計時（exam 倒數自動交卷、training 不倒數）、70 分判定
├─ SwiftData        TestRecord、Favorite、UserList（清單）、PackState（已下載版本）、設定
├─ AccountSync      Sign in with Apple（AuthenticationServices）＋CloudKit 私人資料庫同步輕量進度 DTO（§7）、離線佇列、衝突合併、刪除帳號
├─ ListIO           清單匯入/匯出（JSON/CSV，格式見 DATA-SCHEMA §6）、schema 驗證與逐題錯誤報告
├─ RichText         題幹/解析渲染：程式碼圍欄、表格行、附圖（對齊網頁版 src/utils/richText.ts 行為）
└─ StoreKit         贊助 IAP 消耗型兩檔 NT$30/150，不鎖任何功能
```

- **離線優先**：題包下載完後作答、紀錄、收藏、清單全部離線；連網只用於抓 manifest／下載題包／IAP／背景同步進度（§7，同步失敗不擋作答）。
- **帳號可選**：網頁版有多使用者切換（`src/store/userStore.ts`、UserSelection 頁），App 版**不做多使用者切換**——單機單使用者；可選 Sign in with Apple 把進度同步到自己的 iCloud（§7），未登入即純本機。
- **檔案落地**：題包 JSON 與圖片存 `Application Support/Packs/<packId>/`，SwiftData 只存索引與使用者資料；刪題包＝刪目錄＋索引，不動紀錄／收藏（紀錄內含題目快照，刪包後仍可檢討，對齊網頁版 TestRecord 內嵌 questions 的設計）。

## 4. 題包下載／更新／刪除流程

1. **檢查**：開啟「題包管理」或 App 啟動時抓 manifest（失敗就用本機清單，顯示「無法檢查更新」不擋用）。
2. **下載**：使用者點下載 → URLSession 下載到暫存 → 驗大小＋SHA-256 → 解析 JSON 驗 schema（題數與 manifest 一致）→ 原子搬移到正式目錄 → 更新 SwiftData PackState。任一步失敗刪暫存、保留舊版、顯示原因。
3. **更新**：同下載流程，成功後才取代舊版；作答進行中不更新該包（提示交卷後再更新）。
4. **刪除**：刪目錄與 PackState；紀錄、收藏、清單中引用該包題目的部分保留快照或標「題包已刪除」。
5. **空間顯示**：題包管理頁顯示每包大小與總占用（manifest `sizeBytes`＋圖片）。

## 5. 清單系統資料流

清單＝使用者自己的題目集合，與官方題包同一套作答介面（整卷／隨機／即時檢誤）。

```
自建：從題庫挑題（收藏延伸）或自編題目 ─┐
匯入：JSON（本 App 匯出格式）/ CSV 範本 ─┼─► 驗證（逐題檢查，錯誤列清單、不整包失敗）
                                        │        │
                                        ▼        ▼
                              SwiftData UserList（題目快照＋作者/說明/版本）
                                        │
匯出：單一 JSON 檔（圖片 base64 或連結）─► 系統分享（AirDrop/訊息/檔案）─► 對方匯入
```

- 格式定義見 DATA-SCHEMA §6（JSON schema＋CSV 欄位對照＋範例）；格式公開寫進本 repo README，第三方可產生相容清單。
- 匯入內容權責由使用者自負，App 條款明載；分享只傳檔案、不經我方伺服器（無伺服器可審查，也無連帶風險）。
- 現況對照：網頁版已有題目匯入／匯出（`src/utils/importExport.ts`、`ImportExportPanel`，含重複 id 差異比對、逐題驗證錯誤訊息）與離線匯入圖片（IndexedDB，`src/utils/importedImagesStorage.ts`），但那是「匯入到題庫」而非「獨立清單」；App 清單系統是新做，驗證規則可沿用 importExport 的 validateOne 邏輯。

## 6. 隱私

- **不收集資料、無追蹤、無分析 SDK**；帳號可選（§7），未登入全功能可用。隱私標籤目標填「不收集資料」，申報評估見 APP-PLAN §5.10.7。
- 連網請求只有：抓 GitHub Releases manifest／題包／圖片、StoreKit IAP、Sign in with Apple、CloudKit 同步（使用者自己的 iCloud 私人資料庫）。開發者無伺服器、無法存取使用者進度。
- 紀錄、收藏、清單、作答答案存本機（SwiftData）；登入後輕量進度另同步至 iCloud 私人資料庫（§7）。刪除 App 只刪本機；雲端資料以 App 內「刪除帳號」清除（APP-PLAN §5.10.6）。
- 匯入清單檔案只在本機解析，不上傳。

## 7. Sign in with Apple＋雲端進度同步（2026-12-31 17:15 定案，排 M3）

需求：「可以登入 APPLE，然後會用儲存考試進度，但不會太佔容量」。詳細設計（載體評估、容量估算、衝突規則、刪除帳號、隱私申報）見 APP-PLAN §5.10，本節記架構層決策：

```
未登入：本機 SwiftData（完整功能）
   │  Sign in with Apple（AuthenticationServices，userID 存 Keychain，無自有伺服器）
   ▼
AccountSync ── 輕量進度 DTO ──► CloudKit Private Database（使用者 iCloud，開發者不可見）
   │                              ▲
   └─ 離線佇列／背景推送          └─ 另一台裝置同 Apple ID 自動拉回
題包 JSON＋附圖：永遠不同步，各裝置自行從 GitHub Releases 下載
```

- **載體**：CloudKit Private Database（建議自寫 CKRecord 同步層，同步 DTO 與 SwiftData 實體解耦）；不用 NSUbiquitousKeyValueStore 存進度本體（總量上限 1 MB、整包覆寫易衝突，評估表見 APP-PLAN §5.10.2）。
- **同步範圍**：作答紀錄摘要、每題計數、錯題／收藏、連續天數、讀書計畫、設定、清單 metadata；**題包與圖片不同步**，紀錄題目快照不同步（以 questionId 回題包重建）。重度使用者雲端總量約 1–2 MB，遠低於免費 iCloud 配額。
- **離線優先**：作答先寫本機、同步背景搬運；紀錄 append-only 聯集合併、計數取大、其餘 last-write-wins、刪除走 tombstone（APP-PLAN §5.10.5）。
- **身分注意**：Sign in with Apple 身分與 iCloud 帳號分工不同，同步前檢查 iCloud 帳號狀態、帳號切換時停同步防串帳（APP-PLAN §5.10.1）。
- **刪除**：App 內刪除帳號清雲端 zone＋本機憑證，世代號防舊裝置回傳復活（APP-PLAN §5.10.6，審查準則 5.1.1(v)）。
- 前置設定（維護者本人，M3 時）：App ID 啟用 Sign in with Apple＋iCloud（CloudKit）capability、CloudKit container 與 schema 部署至 Production。

## 8. 貢獻與合併流程（公開庫）

- 接受外部 PR：新梯次轉錄、解析修正、答案勘誤。合併前必跑 `npm run validate-banks`（exit 0）＋人工核對官方答案表（SOP 見 DATA-SCHEMA §7.2）。
- 解析品質門檻：自寫、白話、程式題講邏輯、計算題給公式步驟；不抄第三方解析。
- 紅線：不收學習指引範例題、不冒用 iPAS／經濟部商標與 logo、每題標梯次出處、非官方聲明常駐 README 與 App 內（DATA-SCHEMA §9）。
