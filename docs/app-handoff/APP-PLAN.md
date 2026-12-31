# APP-PLAN — 「塗卡練習室」私人 iOS App 計畫（接手包）

> 定位：iPAS 歷屆公告試題的離線模考 App。核心全免費＋贊助 IAP，零伺服器。
> 架構見 [ARCHITECTURE.md](./ARCHITECTURE.md)，資料格式見 [DATA-SCHEMA.md](./DATA-SCHEMA.md)，畫面組件見 [UI-COMPONENTS.md](./UI-COMPONENTS.md)。
> §5 使用者進度、§6 設定頁、§7 既有 App 經驗對應，為 Jimmy 2026-12-31 補充要求納入。
> §5.10 Sign in with Apple＋雲端進度同步，為 Jimmy 2026-12-31 17:15 補充：「APP 會設計 可以登入 APPLE 然後會用儲存考試進度 但不會太佔容量」。

## 1. 基本定版

| 項目 | 內容 |
|---|---|
| App 名稱 | **塗卡練習室**（不含 iPAS，Jimmy 2026-12-31 定版） |
| 商店副標建議 | 「歷屆試題模考練習」方向（可加「離線塗卡・錯題重刷」），不冒用官方、不寫「官方」 |
| Bundle ID | `com.ksh.bubblesheet`（Jimmy 2026-12-31 17:13 定版） |
| Repo | 私人（題庫公開庫沿用 `jimmy77733/securitytestAPP`，App 程式不公開） |
| 技術 | SwiftUI、**最低 iOS 17**、SwiftData、StoreKit 2、URLSession＋SHA-256 驗證、AuthenticationServices（Sign in with Apple）、CloudKit Private Database（雲端進度，§5.10） |
| 贊助 IAP | 消耗型兩檔 NT$30／150，比照哈哈背單字；不鎖任何功能 |
| 帳號 | **可選** Sign in with Apple：未登入完整本機模式，登入後進度同步至使用者自己的 iCloud 私人資料庫（§5.10）；無自有伺服器、無密碼 |
| 隱私標籤 | 目標「不收集資料」：無追蹤、無分析 SDK，進度只進使用者 iCloud 私人資料庫、開發者無法存取；申報細節見 §5.10.7（ARCHITECTURE §6） |
| 供應地區 | 排除中國大陸（比照收！收！收！／演繹研究社） |
| 風格 | 記事本＋2B 鉛筆（UI-COMPONENTS 品牌語言），圖示方向見 UI-COMPONENTS §6 |

## 2. 里程碑 M0–M4（每項可直接派工）

### M0 題包發布層（公開庫側，不寫 App）
- [ ] `scripts/build-packs.mjs`：讀 `src/data/banks/*.json`＋圖片，正規化為物件頂層題包、算 SHA-256／大小、產 `manifest.json`（格式 DATA-SCHEMA §5）；產出前先跑 validate-banks，失敗中止。
- [ ] 首批題包上 GitHub Releases（31 包全上），manifest 固定入口 `releases/latest/download/manifest.json` 可抓。
- [ ] README 補：出處、非官方聲明、貢獻方式（PR 流程與 validate 要求）、清單格式連結。
- [ ] AI 初級題庫收錄（`ai_primary1`／`ai_primary2`，DATA-SCHEMA §2.1、§8）接通網頁版（本輪並行派工）。
- 驗收：App 外以 curl 抓 manifest、抽一包下載驗 SHA-256 通過、題數與 manifest 一致；validate exit 0。

### M1 iOS 骨架＋單科目模考
- [ ] 私人 repo 建專案（Bundle ID 待 Jimmy 選定）、DesignTokens 落地（UI-COMPONENTS §1）、NotebookSheet／BubbleOptionRow／AnswerSheetDots／StampBadge 組件化（一 View 一檔）。
- [ ] PackManager：抓 manifest、題包下載／驗證／落地／刪除（ARCHITECTURE §4）。
- [ ] 整卷模考（單科目先行，建議 ai1）：計時、跳題、標記旗、交卷確認、成績單＋印章、紀錄存 SwiftData。
- 驗收：iPhone 實機整卷 50 題跑完、計時交卷（手動＋時間到自動）、紀錄重開 App 仍在、飛航模式可作答。

### M2 功能對齊網頁版＋進度系統
- [ ] 四題庫（＋AI 初級）全接、隨機練習、即時檢誤、閱讀模式、收藏、錯題本（§5.3）。
- [ ] 記事本＋2B 鉛筆外型完整移植：牛皮紙桌面、夜讀深色、動畫規格（UI-COMPONENTS §2）、DeskScatter。
- [ ] 使用者進度：科目趨勢、學習日曆／連續天數、考試倒數與讀書計畫、弱點分析（§5）。
- [ ] 設定頁（§6）除每日一題通知外全項。
- 驗收：與網頁版逐項對照清單全過；深色／淺色／跟隨系統截圖；Dynamic Type 最大字級不破版；實機（iPhone 16 Plus＋iPhone 12）跑完整流程。

### M3 清單系統＋Apple 登入與雲端進度
- [ ] 自建清單（挑題加入／自編題目編輯器）、匯入 JSON／CSV（逐題錯誤報告）、匯出分享（DATA-SCHEMA §6）。
- [ ] 清單作答（整卷／隨機／即時檢誤共用引擎）、清單管理（改名／刪除／複製）。
- [ ] **Sign in with Apple＋CloudKit 雲端進度**（§5.10）：AuthenticationServices 登入／憑證狀態檢查、CloudKit Private Database 同步輕量進度、首次登入本機進度遷移合併、登出與刪除帳號（刪雲端資料）流程、設定頁帳號分節。排 M3 理由：M2 先把進度實體（§5.8）定型，同步層只搬已定型的輕量 DTO，不與進度系統同時開發互相干擾；清單 metadata 同步也搭同一批。
- 驗收：匯出清單在另一台裝置匯入作答成功；壞檔匯入有明確逐題錯誤、不整包失敗；CSV 範本匯入成功。**兩台裝置（iPhone 16 Plus＋iPhone 12）同 Apple ID 登入，A 機作答交卷後 B 機紀錄／錯題／收藏／連續天數一致；飛航模式作答、恢復連線後自動合併且不重複；未登入全功能可用；登出後本機進度保留；刪除帳號後雲端資料清空、另一台裝置同步消失。**

### M4 贊助 IAP＋送審
- [ ] StoreKit 消耗型兩檔、贊助頁（不鎖功能、誠實標示贊助性質）。
- [ ] 每日一題通知（P1 可延）、商店素材（§3）、隱私標籤、審查備註（試題來源＋非官方聲明）。
- [ ] TestFlight 實機驗證 → 送審（**Jimmy 按**）。
- 驗收：TestFlight 版 IAP 沙盒購買成功、素材齊全、Jimmy 親玩確認後送審。

P1（上架後）：弱點分析深化、Apple Watch 每日一題。（雲端進度已提前至 M3，見 §5.10，不再列 P1。）P2：Android APK（無 Google Play 帳號，比照默墨只給認識的人）、清單市集（需伺服器與審查，暫不做）。

## 3. 商店素材清單

- [ ] App 圖示：A 記事本＋鉛筆定版（Jimmy 2026-12-31 17:12 確認，`icon-a-final.png`）；深色變體待做；載入動畫筆尖已修正並渲染驗證。
- [ ] 截圖美化版（6.9"／6.5" 至少一組）：首頁試卷封面、作答塗卡、成績單印章、錯題地圖、夜讀深色、題包管理。**不用原始截圖、不用 AI 模板感排版**（多少貨／收！收！收！教訓，§7）。
- [ ] 名稱「塗卡練習室」、副標「歷屆試題模考練習」方向、描述（含非官方聲明與試題出處）、關鍵字（避開冒用官方商標的寫法）、支援 URL（公開庫 GitHub）、隱私政策 URL（Notion 公開頁，比照演繹研究社）。
- [ ] 審查備註：試題為官方公告試題、解析自寫、與產發署／工研院無合作授權關係、贊助 IAP 不鎖功能。
- [ ] 年齡分級、供應地區排除中國大陸、免費＋IAP 標示。

## 4. 必須 Jimmy 本人處理

| 事項 | 為什麼 |
|---|---|
| Bundle ID 二選一、App 圖示方向選定 | 品牌定版 |
| App Store Connect 建 App 紀錄、建立贊助 IAP 兩檔 | 帳號與收款設定 |
| 簽章／Team 設定、TestFlight 上傳確認 | 憑證在他的 Mac／帳號 |
| **送審與正式發布按下** | 既有默契：最後送審 Jimmy 按（明確授權代送才例外） |
| 實機手感確認（塗卡、印章、夜讀） | 模擬器不算驗證（§7） |

其餘（程式、題包、素材製作、文件）可派工，交付附截圖與驗收清單。

## 5. 使用者進度設計（Jimmy 2026-12-31 補充）

### 5.1 作答紀錄模型
- **每卷**：一次作答＝一筆 TestRecord（科目／梯次／模式／出題方式／分數／答對數／用時／是否及格／是否逾時交卷／完成時間），內嵌題目與答案快照——刪題包後仍可檢討（對齊網頁版 `TestRecord` 設計）。
- **每題**：QuestionAttempt 累計每題作答次數、答對次數、最近作答時間、最近是否答對、平均用時（可選）。錯題本、弱點分析、每日一題都吃這張表，不掃全部紀錄重算。

### 5.2 科目正確率趨勢
- 每科目（bank＋category）歷次整卷分數散布＋70 及格線（ScoreRuler 延伸），另加最近 5 卷平均與最佳成績。
- 隨機／即時檢誤不混入整卷趨勢（分開統計正確率），避免趨勢失真。

### 5.3 錯題本生命週期（具體規則）
- **入本**：任一模式答錯（或未答）即入錯題本，`wrongCount+1`、`streakCorrect=0`。
- **移出**：在錯題重刷或任何模式**連續答對 2 次**（且兩次間隔 ≥1 天，避免剛看完解析馬上答對的假熟練）→ 移出錯題本、標記「已克服」保留歷史。
- **再錯**：移出後再答錯重新入本，`wrongCount` 繼續累計。
- 手動：使用者可手動移出（「我會了」）或收藏釘選；錯題本可整本重刷（隨機序）或依科目篩。
- 顯示：每題顯示錯過幾次、最近答錯日期、目前連對進度（0/2、1/2）。

### 5.4 收藏
- 收藏與錯題本獨立（收藏是主動標記、錯題是自動收集）；收藏題可一鍵組成清單練習。對齊網頁版 FavoriteQuestion 快照設計。

### 5.5 連續練習天數／學習日曆／考試倒數／讀書計畫
- **學習日曆**：以「有完成任一卷或 ≥10 題即時檢誤」為當日打卡，月曆呈現（記事本撕曆風），連續天數 streak 顯示在首頁；斷一天不清零歷史、只重算當前 streak（不懲罰式設計）。
- **考試倒數**：使用者自設目標考試（科目＋日期，可多場；預設帶入最近場次），首頁撕曆倒數（CountdownCalendar 改吃使用者設定，不寫死 2027-04-24）。
- **讀書計畫進度**：每科目設定目標（例「考前整卷跑完 115-2、115-1、114-2」或「每週 3 卷」），以完成卷數／題數顯示進度條（紙面刻度尺風，不用百分比圓環）；計畫是建議不是鎖定，未達標不跳懲罰通知。

### 5.6 弱點分析
- 依 category 統計正確率（每題 Attempt 聚合），正確率最低科目優先提示；題數樣本 <20 標「樣本不足」不下結論。
- 進階（P1）：依梯次、題型（single／multiple）、題組題正確率切分；給「建議重刷」一鍵組卷（弱點科目＋錯題混合）。

### 5.7 多使用者切換評估
網頁版有多使用者切換（userStore＋UserSelection 頁，紀錄／收藏依 userId 分開）。**App 版建議不保留**，理由：手機是個人裝置（多少貨同機多人是店內共用情境，題庫練習不是）；拿掉可簡化 SwiftData 模型與 iCloud 同步、避免切錯帳號作答的混亂。若日後有家庭共用 iPad 需求，再以「學習檔案」形式加回（P2），模型預留 `profileId` 欄位預設單一值、遷移不痛。

### 5.8 本機儲存 schema（SwiftData 實體）

| 實體 | 主要欄位 |
|---|---|
| `PackState` | packId、questionBank、year、version、questionCount、sizeBytes、downloadedAt、localPath |
| `TestRecord` | id、questionBank、category、year、mode、orderMode、score、totalQuestions、correctCount、durationSec、passed、timedOut、completedAt、questionsSnapshot（JSON Data）、answers（JSON Data） |
| `QuestionAttempt` | questionId（unique）、questionBank、category、attemptCount、correctCount、wrongCount、streakCorrect、lastAnsweredAt、lastCorrect、inWrongBook、masteredAt |
| `Favorite` | questionId（unique）、questionSnapshot（JSON Data）、favoritedAt |
| `UserList` | id、title、author、listDescription、version、createdAt、updatedAt、questionsSnapshot（JSON Data）、source（自建／匯入） |
| `StudyPlan` | id、questionBank、category、examDate、targetDescription、weeklyTarget、createdAt |
| `DailyActivity` | date（unique，yyyy-MM-dd）、questionCount、testCount |
| `AppSettings` | appearance、fontScale、timerReminder、dailyQuestionEnabled、dailyQuestionTime、profileId（預留） |

題包 JSON 與圖片存檔案目錄不進 SwiftData（ARCHITECTURE §3）；快照用 JSON Data 是為了刪包後檢討與清單分享一致。

### 5.9 匯出備份／換機遷移
- **匯出／備份／還原**：設定內「匯出進度備份」產單一 JSON（紀錄＋錯題＋收藏＋清單＋計畫＋設定，不含題包），系統分享存檔；還原時預覽筆數、確認後覆蓋或合併（合併規則同 §5.10.5）。這也是換機遷移的保底路徑（不依賴 iCloud）。
- **換機**：新機登入同 Apple ID → 雲端進度自動帶回（§5.10）、題包重新下載；或手動匯入備份檔。贊助 IAP 消耗型不還原（贊助性質，頁面明講）。

### 5.10 Sign in with Apple＋雲端進度同步（Jimmy 2026-12-31 17:15 定案，排 M3）

需求原話：「APP 會設計 可以登入 APPLE 然後會用儲存考試進度 但不會太佔容量」。原則：**登入是加值不是門檻**——未登入完整本機模式；登入後進度存使用者自己的 iCloud，開發者零伺服器、零資料保管。

#### 5.10.1 登入方式
- **Sign in with Apple**（AuthenticationServices，`ASAuthorizationAppleIDProvider`）：只取穩定 userID（存 Keychain）＋可選顯示名稱，不取 email（不需要就不索取，減少審查與隱私申報面）；App 啟動以 `getCredentialState` 檢查憑證是否仍有效（使用者在系統設定撤銷時回到未登入本機模式，進度不刪）。
- 無自有帳號系統、無密碼、無後端驗證 token：身分只用來綁定「這台裝置的進度屬於哪個 Apple 使用者」與觸發同步。日後若加伺服器才需驗 identityToken，現階段不做。
- **注意身分分工**：CloudKit 私人資料庫綁的是裝置 iCloud 帳號，Sign in with Apple 是 App 內身分，兩者通常同一 Apple ID 但不保證（家人共用 iCloud、公司帳號等）。處理：同步前檢查 `CKContainer.accountStatus`，未登入 iCloud 時提示「登入 iCloud 後才能同步進度」並維持本機模式；帳號切換（iCloud 帳號變更通知）時停止同步、提示使用者確認，避免把 A 的進度寫進 B 的 iCloud。

#### 5.10.2 儲存載體評估與建議

| | NSUbiquitousKeyValueStore | **CloudKit Private Database（建議）** |
|---|---|---|
| 容量上限 | 總量 **1 MB**、最多 1,024 個 key | 計入使用者 iCloud 配額（免費 5 GB），進度量級遠低於上限 |
| 資料形態 | key-value 整包覆寫，無查詢 | 結構化 CKRecord、可查詢、可訂閱變更推播 |
| 衝突 | 整包 last-write-wins，兩台同時作答易互相覆蓋 | 逐筆 record 合併（§5.10.5），append-only 紀錄天然不衝突 |
| 開發成本 | 極低 | 中：需 iCloud container、schema 部署至 Production、同步引擎（或 SwiftData CloudKit mirroring） |
| 適用 | 只存設定與連續天數等小狀態 | 作答紀錄、錯題、收藏等會成長的資料 |

**建議：CloudKit Private Database 為主**（進度本體），KVS 只可選用於同步開關等極小狀態、不必引入。實作二選一，M3 開工時定：(a) SwiftData＋CloudKit mirroring——但 §5.8 實體含題目快照 JSON Data，直接 mirroring 會把快照也同步上去、違背輕量原則，必須先拆「本機實體／同步 DTO」；(b) 自寫 CKRecord 同步層（建議）——同步 DTO 與本機模型解耦、欄位可控、衝突規則可測，代價是多一層對映程式。無論哪種，**同步出去的永遠是 §5.10.3 的輕量 DTO，不是 SwiftData 實體原樣**。

#### 5.10.3 同步範圍（只同步輕量進度）
同步：作答紀錄摘要（TestRecord 去快照版：id、科目／梯次／模式、分數、答對數、用時、及格與否、完成時間、每題作答結果以 questionId＋選項索引陣列表示）、QuestionAttempt 計數、錯題本狀態、收藏（questionId＋時間）、連續天數／DailyActivity、StudyPlan、AppSettings、清單 metadata（id、標題、作者、說明、版本、題目 id 參照清單）。
**不同步**：題包 JSON 與附圖（各裝置自行從 GitHub Releases 下載，見 ARCHITECTURE §4）、紀錄內的題目快照（檢討時以 questionId 回題包重建；題包未下載時提示下載）、清單自編題目全文與圖片（metadata 先行；自編題內容同步列 P1 並設大小上限，避免雲端膨脹——此限制在清單頁明示）。
刪除以 tombstone（deletedAt）同步，避免刪掉的收藏／清單在另一台復活；tombstone 保留 90 天後清除。

#### 5.10.4 容量估算（不會太佔容量）
- 每卷紀錄摘要：欄位＋50 題作答索引，約 **0.5–1 KB**；每天考 2 卷、連考一年約 730 卷 ≈ **0.7 MB**。
- QuestionAttempt：每題約 100 B，全題庫 3,060 題全作答過也約 **0.3 MB**；收藏／錯題／日曆／設定／清單 metadata 合計通常 **< 0.1 MB**。
- **重度使用者總量約 1–2 MB**，佔免費 iCloud 5 GB 的 0.04% 以下；對照題包本體約 10 MB 且不同步——這就是「存進度但不佔容量」的關鍵。設定頁帳號分節顯示「雲端進度約 X KB」讓使用者安心。

#### 5.10.5 離線優先與衝突解決
- **離線優先**：所有作答先寫本機 SwiftData，同步是背景搬運；無網路、未登入、iCloud 滿或關閉同步都不影響作答，待同步佇列（dirty flag＋updatedAt）恢復連線後自動推送。同步狀態在設定頁顯示（已同步時間／待同步筆數／錯誤原因），不跳打擾式彈窗。
- **衝突規則**：作答紀錄 **append-only**（UUID 主鍵，兩台紀錄取聯集、永不覆寫）；QuestionAttempt 計數取較大值、lastAnsweredAt 取較新、錯題本狀態以較新事件為準；收藏／清單 metadata／設定 **last-write-wins**（updatedAt＋裝置 id 破同秒平局）；刪除 tombstone 優先於較舊的編輯。
- **首次登入遷移**：本機既有進度與雲端進度以同一套合併規則取聯集（紀錄以 UUID＋內容雜湊去重，避免同一卷重複），合併完成前不刪本機資料；使用者在另一台已有進度時不覆蓋、不詢問二選一，靜默合併後在設定頁顯示合併筆數。

#### 5.10.6 登出、刪除帳號與資料刪除（App Store 審查要求）
- **登出**：清除 Keychain 憑證、停止同步，本機進度保留（回到本機模式）；雲端資料不刪，重新登入即接回。
- **刪除帳號**（審查準則 5.1.1(v)：提供帳號建立就必須能在 App 內刪除帳號）：設定→帳號→刪除帳號，二次確認後刪除 CloudKit 私人資料庫中本 App 的全部 record（刪自訂 zone 一次清空）、清除本機憑證，並提供「同時刪除本機進度」選項（預設不刪、明示差別）；完成後引導使用者至系統設定撤銷 Sign in with Apple 授權（無伺服器故無 refresh token 可撤銷，頁面說明清楚）。刪除後另一台裝置下次同步應看到資料消失（tombstone／zone 重建處理，不得把本機舊資料自動回傳復活——以「雲端世代號」generation 欄位防回傳）。
- 重置進度（§6 資料分節）與刪除帳號分開：重置只清進度內容、保留帳號與同步；刪除帳號是整包移除。

#### 5.10.7 隱私標籤與申報
- 資料只進**使用者自己的 iCloud 私人資料庫**，開發者無伺服器、無法存取；Sign in with Apple userID 只存裝置 Keychain、不上傳。依此設計，App Privacy 目標申報**「不收集資料」**，隱私政策明載同步機制與刪除方式。
- 送審前再對照當時 App Privacy 問卷確認：若審查認定需申報，備案申報為 Identifiers（User ID）＋User Content（Other User Content），用途 App Functionality、與使用者連結、**不用於追蹤**。無分析 SDK、無廣告識別碼維持不變。
- 審查備註補：帳號為可選、未登入全功能可用、刪除帳號路徑（設定→帳號→刪除帳號）供審查員實測。

## 6. 設定頁規劃（Jimmy 2026-12-31 補充）

記事本分節呈現（NotebookSheet＋SectionHead），每項即時生效、不用按儲存：

| 分節 | 項目 | 說明 |
|---|---|---|
| 外觀 | 主題：淺色牛皮紙／夜讀／跟隨系統 | 對齊網頁版 themeStore 三態 |
| | 字體大小：標準／大／特大（疊加 Dynamic Type） | 題幹與選項同步縮放 |
| | 減少動態效果：跟隨系統／強制關閉動畫 | 印章改淡入、shake 取消 |
| 作答 | 計時提醒：剩 10 分／5 分鐘提示（開關＋震動） | 模考專用 |
| | **音效開關**（預設開，尊重系統靜音鍵） | 音效清單見 UI-COMPONENTS §8 |
| | **震動開關**（預設開，與音效獨立） | Haptics 對應表見 UI-COMPONENTS §9 |
| | 即時檢誤自動展開解析（開關，預設開） | |
| | 交卷前未答提醒（開關，預設開） | |
| 通知 | 每日一題：開關＋時間＋科目範圍 | 本機通知，不需伺服器；題目從已下載題包抽、優先錯題 |
| | 考試倒數提醒：考前 30／7／1 天 | 依 §5.5 自設考試日 |
| 題包管理 | 科目清單：下載／更新／刪除、每包大小與版本、總儲存空間顯示、檢查更新 | ARCHITECTURE §4 |
| 清單管理 | 我的清單：建立／匯入／匯出／刪除 | DATA-SCHEMA §6 |
| 帳號 | Sign in with Apple 登入／登出；同步狀態（已同步時間／待同步筆數／雲端進度約 X KB）；同步開關；**刪除帳號（二次確認，刪雲端全部進度，§5.10.6）** | §5.10，未登入顯示登入好處（換機／多裝置進度一致）不強迫 |
| 資料 | 匯出進度備份／還原；**重置進度（二次確認，輸入確認或長按，刪紀錄／錯題／收藏／日曆，保留題包與清單）** | §5.9 |
| 贊助 | 贊助入口 NT$30／150、贊助說明（不鎖功能） | 比照哈哈背單字 |
| 關於 | 版本、試題出處、**非官方聲明**、隱私說明、意見回饋（mailto 或 GitHub Issues 連結）、公開題庫庫連結 | 聲明文 DATA-SCHEMA §9 |

## 7. 既有 App 經驗對應（出處：`~/memory/topics/projects-ios.md`、iOS App Playbook `~/workspace/custom-skills/ios_app_playbook/SKILL.md`、MEMORY.md）

| 來源經驗 | 對應到塗卡練習室的設計決策 |
|---|---|
| 哈哈背單字：核心免費＋消耗型贊助 NT$30/150、不鎖功能 | 直接沿用同兩檔贊助；題目是官方公告試題，賣體驗不賣題目 |
| 哈哈背單字：圖音分章節組件按需下載、manifest 版控（v1.43.0、1,868 組件） | 題包一梯次一包＋manifest＋SHA-256（ARCHITECTURE §2）；但規模小得多（31 包約 10MB），不需背單字等級的組件管線，發布腳本一支搞定 |
| 哈哈背單字：素材載點不用 R2（無 spending limit）、GitHub Releases | 題包走 Releases，不自架載點 |
| 默墨：文案庫遠端拉取更新、執行時零 AI、私人源頭＋公開產出包 | 題包遠端更新同模式；解析是預寫入庫、App 不做 AI 生成解析（品質可控、離線可用） |
| 多少貨：設定／預覽教訓（AI 模板感、主題混雜、截圖主題放錯）；同機多人切換是店內情境 | 設定頁與商店截圖統一記事本主題、截圖逐張核對來源；多使用者不搬（§5.7 理由） |
| 多少貨：辨識待確認清楚標示、備份/CSV 都做 | 清單匯入逐題錯誤標示、不整包失敗；進度備份匯出（§5.9） |
| LockIt：容錯設計（語音 Levenshtein 容錯、隱藏解鎖保留） | 作答容錯：誤觸交卷有確認、離開作答保留進度可續作、計時到自動交卷前提醒；重置進度二次確認防誤刪 |
| 收！收！收！／演繹研究社：截圖美化版、排除中國大陸、隱私不收集、送審素材先行 | §3 素材清單照此；Playbook 明定「上架素材開發期同步準備、不要最後才補」 |
| 通用：真機驗證（背單字實機 bug、默墨實機手感、口說功能定實機驗證可用） | 每里程碑驗收含實機（iPhone 16 Plus＋12），模擬器通過不宣稱完成 |
| 通用：範例畫面組件化（Jimmy 2026-12-30 定）、截圖先行給 Jimmy 選 | UI-COMPONENTS 逐組件拆包；圖示與科目色先出方向截圖 |
| 通用：送審由 Jimmy 按、明確授權才代送 | §4 明列 |
| Playbook：規劃先判斷產品類型、規則回溯證據、與專案現況衝突以現況為準 | 本接手包數值皆實查現行程式，與規格不一致處在回報列明 |
