# DATA-SCHEMA — 題庫資料格式（接手包）

> 「塗卡練習室」App 與網頁版／空間版共用同一份題庫 schema。
> §1–§4、§7.1 為 2026-12-31 實查本 repo 現況（`src/types/index.ts`、`src/data/banks/`、`scripts/validate-banks.mjs`、`public/question-images/manifest.json`）；§5 題包 manifest 已於 M0 實作發布（packs-v1.0.0）、§6 清單格式為新設計（M3 實作）；§8 擴充路線圖、§9 紅線。

## 1. 現行題庫 schema（實查）

### 1.1 頂層：兩種形態並存（重要）

`src/data/banks/` 共 54 檔、3,710 題、150 題組（十五庫，含 AI 初級兩科、AI 中級三科、淨零碳初級兩科／中級兩科、營運智慧初級兩科與 AIoT 初級學科兩科；營運智慧與 AIoT 共四庫已接通登記、題目待入庫，目前各 0 題、無題檔）。頂層有兩種：

| 形態 | 檔案 | 說明 |
|---|---|---|
| 物件 `{description, questionGroups, questions}` | 41 檔（intermediate 12 檔＋ai_primary1／ai_primary2 各 5 檔＋ai1／ai2／ai3 各 3 檔＋nz_primary1／nz_primary2 各 3 檔＋nz1／nz2 各 2 檔） | `description` 為梯次全名，`questionGroups` 可為空陣列 |
| 純陣列 `Question[]` | 13 檔（primary 全部，108-2～114-2） | 無 description、無 questionGroups |

載入端（`src/data/questionBanks.ts`）兩種都吃，依每題 `questionBank` 分庫；不在十五庫內的題目略過並警告。
**題包發布時一律正規化為物件形態**（primary 補 `description` 與 `questionGroups: []`），App 端只處理一種格式；repo 原始檔不強制改寫。

檔名慣例：`q_<questionBank>_<梯次>.json`，例 `q_ai1_115-2.json`、`q_intermediate_108-1.json`、`q_primary_114-2.json`。
每檔題數：primary 100（管理 50＋技術 50）、intermediate 80（規劃 40＋防護 40）、ai_primary1／ai_primary2／ai1／ai2／ai3／nz_primary1／nz_primary2／nz1／nz2 各 50。

### 1.2 每題欄位（9 欄位＋題組題加 1）

實查 3,710 題：3,139 題為 9 欄位，571 題另有 `questionGroupId`（共 10 欄位）。型別定義在 `src/types/index.ts` 的 `Question`。

| 欄位 | 型別 | 必填 | 說明／實查值 |
|---|---|---|---|
| `id` | string | ✔ | 全域唯一。慣例 `q_<bank>_<梯次>[_<科目代號>]_<題號>`，例 `q_ai1_115-2_1`、`q_intermediate_115-2_o_5`（o=規劃、p=防護）、primary 用 `s`／`m` 等代號。validate 只查唯一、不查格式 |
| `questionBank` | enum | ✔ | 見 §2 |
| `type` | enum | ✔ | `single`（3,433 題）／`multiple`（277 題） |
| `question` | string | ✔ | 題幹。支援程式碼圍欄（` ```python … ``` `）與表格行，渲染見 `src/utils/richText.ts`；題組題題幹常以「【題組 N】」開頭 |
| `options` | `[{id, text}]` | ✔ | 恰 4 個（2 題 legacy 只有 3 個，見 §7.1），id 固定 `opt_a`～`opt_d` 不重複，text 非空 |
| `correctAnswers` | string[] | ✔ | 正解 option id 陣列，非空且都在 options 內。實查長度：1 個 3,428 題、2 個 98、3 個 170、4 個 14。`single` 原則恰 1 個（7 題 legacy 雙答案＝送分題，另有 1 題官方雙答案 `q_nz_primary1_115-3_13`，選中其一即算對）；`multiple` 集合完全一致才算對 |
| `explanation` | string | ✔（validate 強制） | 自寫解析，3,710 題全有。型別上是選填，但 validate 要求非空，新題一律要寫 |
| `year` | string | ✔（validate 強制） | 梯次，例 `'115-2'`。**早期 intermediate 例外**：108／109／110／111／112 只有年度、無梯次後綴（檔名是 `108-1` 但 year 是 `'108'`），照原資料保留、不可自行改（groupKey 依 year 組，改了會斷） |
| `category` | string | ✔（validate 強制） | 科目全名，見 §2 |
| `questionGroupId` | string | 題組題才有 | 短格式題組編號，例 `'1'`。與 bank／category／year 組成 groupKey 對應題組（§3） |

範例（`q_ai1_115-2.json` 第 1 題，節錄）：

```json
{
  "id": "q_ai1_115-2_1",
  "questionBank": "ai1",
  "type": "single",
  "question": "某物流公司為在車載裝置上即時解析調度指令，自建輕量化 Transformer 編碼器…",
  "options": [
    { "id": "opt_a", "text": "將平均池化改為取 [CLS] 的輸出向量" },
    { "id": "opt_b", "text": "增加詞嵌入的維度" },
    { "id": "opt_c", "text": "在編碼器輸入前加入位置編碼（Positional Encoding），並重新訓練編碼器" },
    { "id": "opt_d", "text": "增加注意力頭（Attention Head）的數量" }
  ],
  "correctAnswers": ["opt_c"],
  "explanation": "平均池化本身不分先後，若輸入沒有位置資訊…",
  "year": "115-2",
  "category": "人工智慧技術應用與規劃"
}
```

### 1.3 作答相關型別（網頁版現況，App 對齊）

定義在 `src/types/index.ts`：`TestMode = 'exam' | 'training'`（模考交卷結算／即時檢誤逐題回饋）、`OrderMode = 'full' | 'random'`（整卷照題號／隨機抽題）、`UserAnswer`（含 `unanswered`）、`TestRecord`（內嵌 questions 快照、`passed` 以 70 分判定）、`FavoriteQuestion`（內嵌 question 快照）。及格門檻 `PASS_SCORE = 70`（`src/data/bankMeta.ts`）。

模考規格（`BANK_META`）：primary 50 題／75 分鐘、intermediate 每科 40 題／90 分鐘、ai_primary1／ai_primary2 各 50 題／75 分鐘、ai1／ai2／ai3 各 50 題／90 分鐘、nz_primary1／nz_primary2 各 50 題／75 分鐘、nz1／nz2 各 50 題／90 分鐘、bi_primary1／bi_primary2 各 50 題／75 分鐘（115 年度簡章）、aiot_primary1／aiot_primary2 各 50 題／75 分鐘（115 年度簡章載 75 分鐘單選、未載題數，50 題依 115 年公告試題計算；**僅學科**，術科考科三機器聯網基礎應用實作、考科四感測器信號調節實務應用為實作測驗、不在題庫範圍）。淨零碳初級、營運智慧初級與 AIoT 初級同時報考的官方及格規則皆為平均 70 分以上且每科 60 分以上（AIoT 非同時報考每科皆須 70 分）；現行單科模考仍以 `PASS_SCORE = 70` 判定，未實作平均規則。計時規則：exam 整卷用官方分鐘數、隨機依題數比例換算（進位、至少 1 分鐘）、時間到自動交卷；training 不倒數、只顯示已用時間；自訂題庫不清倒數。

## 2. 列舉值：questionBank 與 category

現有十五庫（`QuestionBank` 型別，validate 的 `VALID_BANKS` 同步；下表列資安兩庫、AI 中級三庫、淨零碳四科、營運智慧初級兩庫與 AIoT 初級學科兩庫，AI 初級兩庫見 §2.1）：

| questionBank | 名稱 | category 值 | 題數 | 梯次（year） |
|---|---|---|---|---|
| `primary` | 資訊安全工程師初級 | `資訊安全管理概論`／`資訊安全技術概論`（各 650） | 1,300 | 108-2～114-2（13 梯次） |
| `intermediate` | 資訊安全工程師中級 | `資訊安全規劃實務`／`資訊安全防護實務`（各 480） | 960 | 108～115-2（12 梯次，早期 year 無後綴） |
| `ai1` | AI 應用規劃師中級科目 1 | `人工智慧技術應用與規劃` | 150 | 114-2、115-1、115-2 |
| `ai2` | AI 應用規劃師中級科目 2 | `大數據處理分析與應用` | 150 | 114-2、115-1、115-2 |
| `ai3` | AI 應用規劃師中級科目 3 | `機器學習技術與應用` | 150 | 114-2、115-1、115-2 |
| `nz_primary1` | 淨零碳規劃管理師初級科目 1 | `淨零碳規劃管理基礎概論` | 150 | 115-1、115-2、115-3 |
| `nz_primary2` | 淨零碳規劃管理師初級科目 2 | `淨零碳盤查規範與程序概要` | 150 | 115-1、115-2、115-3 |
| `nz1` | 淨零碳規劃管理師中級科目 1 | `節能減碳技術實務` | 100 | 115-1、115-2 |
| `nz2` | 淨零碳規劃管理師中級科目 2 | `碳管理制度實務` | 100 | 115-1、115-2 |
| `bi_primary1` | 營運智慧分析師初級科目 1 | `營運智慧概論` | 0（待入庫） | 115-2（官方公告，待取得 PDF） |
| `bi_primary2` | 營運智慧分析師初級科目 2 | `經營管理數位化概論` | 0（待入庫） | 115-2（官方公告，待取得 PDF） |
| `aiot_primary1` | AIoT 應用工程師初級學科科目 1（共同科目，僅學科） | `AIoT基礎概論` | 0（待入庫） | 115-2（官方公告檔名，待取得 PDF；成果頁稱第一次） |
| `aiot_primary2` | AIoT 應用工程師初級學科科目 2（僅學科） | `物聯網系統與應用` | 0（待入庫） | 115-2（官方公告檔名，待取得 PDF；成果頁稱第一次） |

注意：primary 最新只到 114-2。2026-12-31 維護線查證：官方學習資源頁已公告 115-2 兩科試題（115.11.27），115-1 兩科亦已公告；但官方 PDF 未能取得逐題核對答案，第三方答案無法雙來源交叉核對（115-1 僅讀書會筆記整卷含答案、阿摩整卷答案需登入；115-2 無完整答案轉錄），故 115-1／115-2 **未入庫**，待取得官方 PDF 後依 §7.2 入庫。`bankMeta.ts` primary `sourceNote` 已同步修正為「108-2～114-2」與實查一致。

### 2.1 新增 AI 初級命名定案（本輪）

AI 應用規劃師初級兩科，沿用 `ai<科目號>` 慣例但加 `primary` 區隔中級：

| questionBank（定案） | 名稱 | category（暫定，收錄時以官方科目全名為準） | 檔名 |
|---|---|---|---|
| `ai_primary1` | AI 應用規劃師初級科目 1 | 人工智慧基礎概論（待官方簡章確認全名） | `q_ai_primary1_<梯次>.json` |
| `ai_primary2` | AI 應用規劃師初級科目 2 生成式／代理式AI應用與規劃（2026-12-31 顯示名稱更新，id 不變） | `生成式AI應用與規劃`（既有題檔 category 與 description 為歷史梯次原名，不改） | `q_ai_primary2_<梯次>.json` |

理由：中級已佔 `ai1`／`ai3`（科目 1、3），初級若用 `ai_p1` 易與 intermediate 的科目代號 `p` 混淆；`ai_primary1` 自明且排序相鄰。category 全名**不可憑記憶寫**，收錄第一梯次時查官方公告試題標題逐字填入，並同步更新本表。
新增庫時要同步改的地方：`src/types/index.ts` 的 `QuestionBank`、`src/data/bankMeta.ts` 的 `BANK_META`／`QUESTION_BANKS`／`isQuestionBank`、`scripts/validate-banks.mjs` 的 `VALID_BANKS`、`src/data/questionBanks.ts` 的 byBank 初始化、科目色 token（`subjectColor.ts`＋globals.css `--subj-*`）。

之後新項目（淨零碳、營運智慧等）命名原則：`<項目英文縮寫>[_<級別>]<科目號>`，全小寫底線分隔，先在本文件登記再收錄，避免 id 與檔名改名（id 一旦發布不可改，紀錄與收藏靠它對應）。

## 3. 題組 questionGroups

```json
{
  "groupKey": "intermediate_資訊安全規劃實務_115-2_1",
  "contentText": "「A 金融科技」是一家提供 SaaS 服務的支付公司…（情境文字）",
  "imageIds": ["g_intermediate_115-2_規劃_1_1"]
}
```

- `groupKey` 格式：`<questionBank>_<category>_<year>_<questionGroupId>`，組法在 `src/utils/questionGroupUtils.ts` 的 `getQuestionGroupKey`（尾端多餘底線去除）。全域不可重複（validate 檢查，跨檔也算）。
- `contentText` 選填、`imageIds` 必填陣列（可空）；兩者皆空 validate 給警告。
- 子題以 `questionGroupId`（短編號）參照；validate 逐題組出 groupKey 查對應題組存在，找不到是錯誤。
- 實查：150 組。ai1 無題組；ai2 有 6 組（115-1／115-2 各 3 組）；ai3 有 9 組；intermediate 每梯次 10 組（規劃 5＋防護 5）；nz1 有 8 組（115-1／115-2 各 4 組）；nz2 有 7 組（115-1 4 組、115-2 3 組）；淨零碳初級兩科無題組。
- 題目本身的附圖（非題組）不寫在 JSON 裡：以題目 id 對應圖片檔，靠圖片 manifest 判斷有無（§4）。

## 4. 圖片 manifest 對應（實查）

- 位置：`public/question-images/manifest.json`，格式 `{ "version": "1.0.0", "generatedAt": "<ISO>", "imageIds": [...] }`，實查 53 個 imageId；同目錄 53 張 PNG（另加 manifest 本身共 54 檔），總量 6.9MB。
- 檔名＝`<imageId>.png`。imageId 兩類：題組圖（題組 `imageIds` 引用，例 `g_intermediate_115-2_規劃_1_1`、舊式 `intermediate_資訊安全規劃實務_108_4_1`）與題目圖（imageId＝題目 id，例 `q_primary_111-1_s_18`，程式以題目 id 查 manifest 決定是否顯示附圖，見 `src/utils/questionImages.ts`）。
- 產生方式：`npm run generate-image-manifest`（`scripts/generate-question-image-manifest.js`）掃目錄重產；新增圖片後必須重跑，validate 會警告「有檔案不在 manifest」並錯誤「manifest 列了但檔案不存在」。
- App 端：題包 manifest 每包列 `images[]`（imageId＋SHA-256＋大小），下載落地後以 imageId 查本機檔；缺圖顯示佔位、不擋作答（舊梯次 legacy 缺圖見 §7.1）。

## 5. 題包 manifest 格式（M0 已實作，packs-v1.0.0）

發布在 GitHub Releases，App 入口固定抓 `releases/latest/download/manifest.json`。

```json
{
  "manifestVersion": 1,
  "generatedAt": "2027-01-05T00:00:00Z",
  "app": { "name": "塗卡練習室", "minAppVersion": "1.0.0" },
  "packs": [
    {
      "packId": "ai1-115-2",
      "questionBank": "ai1",
      "bankName": "AI 應用規劃師中級科目 1 人工智慧技術應用與規劃",
      "category": "人工智慧技術應用與規劃",
      "year": "115-2",
      "version": "1.0.0",
      "questionCount": 50,
      "groupCount": 0,
      "examQuestions": 50,
      "examMinutes": 90,
      "file": {
        "name": "q_ai1_115-2.json",
        "url": "https://github.com/jimmy77733/securitytestAPP/releases/download/packs-2027.01/q_ai1_115-2.json",
        "sizeBytes": 98213,
        "sha256": "<64 hex>"
      },
      "images": [
        { "imageId": "g_intermediate_115-2_規劃_1_1", "url": "…/g_intermediate_115-2_規劃_1_1.png", "sizeBytes": 123456, "sha256": "<64 hex>" }
      ],
      "imagesComplete": true,
      "minAppVersion": "1.0.0",
      "sourceNote": "iPAS 官方公告試題 115 年度第 2 次",
      "changelog": [ { "version": "1.0.1", "date": "2027-01-20", "note": "第 18 題答案更正（官方更正公告）" } ]
    }
  ]
}
```

規則：
- `packId = <questionBank>-<year>`，一梯次一包；primary／intermediate 一包含兩科（category 在題目層區分），`category` 欄位此時填兩科名稱陣列或省略，App 以題目 category 篩選。
- 版本策略見 ARCHITECTURE §2.2：新梯次＝新 pack；答案更正＝patch+1＋changelog；schema 破壞變更＝major+1＋提高 `minAppVersion`。
- `sha256`／`sizeBytes` 由發布流程計算；v1.0.0 實際發布形式為兩個 archives（`question-packs.zip`、`images.zip`）＋manifest 內逐包/逐圖 `archiveEntry`，與上方範例的逐檔 `url` 形式不同，App 以 archives 形式為準。自動化產出已補 `scripts/build-packs.mjs`（`npm run build-packs -- --version X.Y.Z --out <目錄>`；0 題已登記題庫不產包、列 manifest `emptyBanks`）。
- App 驗證順序：大小 → SHA-256 → JSON 解析 → 題數與 `questionCount` 一致 → 落地。失敗不覆蓋舊版。

## 6. 清單匯入／匯出格式（新設計，M3 實作）

### 6.1 JSON（主要格式，匯出即此格式）

```json
{
  "format": "tuka-list",
  "formatVersion": 1,
  "list": {
    "id": "list-20270105-abc123",
    "title": "我的弱點題清單",
    "author": "維護者",
    "description": "115-2 錯題整理",
    "version": "1.0.0",
    "createdAt": "2027-01-05T10:00:00+08:00",
    "updatedAt": "2027-01-05T10:00:00+08:00"
  },
  "questionGroups": [],
  "questions": [
    {
      "id": "custom-001",
      "questionBank": "custom",
      "type": "single",
      "question": "題幹…",
      "options": [
        { "id": "opt_a", "text": "…" }, { "id": "opt_b", "text": "…" },
        { "id": "opt_c", "text": "…" }, { "id": "opt_d", "text": "…" }
      ],
      "correctAnswers": ["opt_b"],
      "explanation": "解析…",
      "year": "自訂",
      "category": "自訂清單",
      "image": { "kind": "base64", "mime": "image/png", "data": "<base64>" }
    }
  ]
}
```

- 題目欄位與 §1.2 完全相同（`questionBank` 自編題填 `"custom"`，從題庫挑的題保留原 id 與原 questionBank，方便對照出處）；額外選填 `image`：`kind: "base64"`（內嵌）或 `kind: "url"`（`url` 欄位）。題組沿用 §3 格式。
- 匯入驗證：逐題檢查（id 非空且清單內不重複、題幹 ≥5 字、options ≥2 且 id 不重複、correctAnswers 非空且在 options 內、type 合法——沿用網頁版 `importExport.ts` validateOne 規則），**錯誤逐題列出、不整包失敗**；通過的題目先預覽再確認匯入。與既有清單 id 重複時提示覆蓋／另存新清單。
- 匯出：單一 JSON 檔，檔名 `<清單名>.tukalist.json`，系統分享傳送。格式文件化在公開庫 README，第三方可產生相容清單。

### 6.2 CSV（給試算表編輯用）

欄位對照（第一列標題，UTF-8、逗號分隔、引號跳脫依 RFC 4180）：

| CSV 欄位 | 對應 JSON | 說明 |
|---|---|---|
| `id` | `id` | 空白則匯入時自動編 `custom-<序號>` |
| `type` | `type` | `single`／`multiple`，空白預設 single |
| `question` | `question` | 題幹（必填） |
| `option_a`～`option_d` | `options[].text` | id 固定 opt_a～opt_d；option_d 可空（3 選項） |
| `answer` | `correctAnswers` | 字母，例 `B` 或多選 `AC`（不分大小寫） |
| `explanation` | `explanation` | 解析，可空 |
| `category` | `category` | 空白預設清單名 |
| `year` | `year` | 空白預設「自訂」 |

範例：

```csv
id,type,question,option_a,option_b,option_c,option_d,answer,explanation,category,year
,single,"下列何者是對稱式加密？",RSA,AES,ECDSA,Diffie-Hellman,B,"AES 為對稱式，其餘為非對稱。",資安基礎,自訂
,multiple,"下列哪些屬於多因素驗證？",密碼,指紋,一次性驗證碼,生日,ABC,"知識、持有、生物特徵三類。",資安基礎,自訂
```

CSV 不支援題組與附圖（需要時用 JSON）；匯入錯誤同樣逐列報告（第幾列、什麼問題）。

## 7. 驗證與新增 SOP

### 7.1 validate-banks 規則（實查 `scripts/validate-banks.mjs`）

`npm run validate-banks`，有錯誤 exit 1、只有警告 exit 0。檢查：

- 每檔題數與十五庫總數輸出；id 全域唯一；`questionBank` 為十五庫之一；`type` 為 single／multiple。
- options 恰 4 個、id 為 opt_a～opt_d 不重複、text 非空。
- correctAnswers 非空且都在 options 內；single 恰 1 個答案；multiple 只有 1 個答案給警告。
- question／explanation／year／category 非空。
- questionGroupId 組出的 groupKey 找得到對應題組；groupKey 不重複；題組 imageIds 對應圖片檔存在。
- 圖片 manifest 列出的檔案都存在（錯誤）；有 PNG 不在 manifest（警告）。

Legacy 例外（警告不擋、清單寫死在腳本，修好要移除）：7 題 single 雙答案（送分題）、2 題只有 3 選項（`q_intermediate_114-1_p_40`、`q_intermediate_114-2_p_24`）、6 個 intermediate 梯次檔題組圖片缺檔（110-1、112-1、112-2、113-1、114-1、114-2）。另有官方雙答案例外 `OFFICIAL_DUAL_ANSWER_SINGLE`（目前 1 題 `q_nz_primary1_115-3_13`，官方公告 B／D 皆可，警告不擋）；此例外只收官方明載雙答案，不收資料錯誤。**新題庫出現其他同類問題一律錯誤**，不新增 legacy 例外。

### 7.2 新增科目／梯次 SOP

1. **取源**：官方公告試題（iPAS 官網學習資源）下載試題＋答案表 PDF；原檔不入庫（repo 只放轉錄 JSON 與附圖）。
2. **轉錄**：依 §1 schema 建 `q_<bank>_<梯次>.json`；id 依慣例編號；題組先建 questionGroups 再填子題 questionGroupId；附圖裁切存 `public/question-images/<imageId>.png`。
3. **答案核對**：逐題對官方答案表（不是對第三方考古站）；官方更正公告一併套用並在解析註明。核對不到官方答案表的梯次，README 來源註記要誠實標信心等級（比照現行 README 對 115-1 的註記）。
4. **解析自寫**：白話、程式題講邏輯、計算題給公式步驟；不抄第三方解析；不收學習指引範例題（§9）。
5. **圖片配齊**：跑 `npm run generate-image-manifest` 重產圖片 manifest；題組圖與題目圖都確認顯示。
6. **驗證**：`npm run validate-banks` 必須 exit 0 且無新增警告；網頁版整卷跑一遍（題數、計時、題組附件紙、附圖）。
7. **登記**：新科目先在本文件 §2 登記命名＋同步程式列舉（§2.1 清單）；更新 README 題數表與來源註記。
8. **發題包**：跑 build-packs 產 manifest 與題包，上 GitHub Releases（ARCHITECTURE §2）；changelog 寫新增梯次。

外部 PR 同走 3–6 步審查：維護者核對官方答案表後才合併，不因 PR 附了答案就跳過。

## 8. 擴充路線圖（優先序）

| 順序 | 項目 | questionBank | 理由／備註 |
|---|---|---|---|
| 1（本輪） | AI 應用規劃師初級科目 1／2 | `ai_primary1`／`ai_primary2` | 2026-12-31 定；受眾與現有 AI 中級重疊、梯次新 |
| 2 | 資安初級新梯次補齊（115-1／115-2…） | `primary`（既有） | 現況只到 114-2；2026-12-31 查證官方已公告 115-1／115-2 兩科，但答案無法雙來源核對（見 §2 注意），待取得官方 PDF 後入庫 |
| 3 | 淨零碳規劃管理師 | `nz_primary1`／`nz_primary2`／`nz1`／`nz2` | 2026-12-31 已收初級 115-1～115-3 與中級 115-1～115-2 共 500 題 |
| 4 | 營運智慧分析師初級科目 1／2 | `bi_primary1`／`bi_primary2` | 2026-12-31 已接通登記；官方僅公告 115-2 一梯兩卷，PDF 下載被擋、第三方答案不可核對，題目待取得官方 PDF 後入庫（中級尚未公告） |
| 5 | AIoT 應用工程師初級學科科目 1／2 | `aiot_primary1`／`aiot_primary2` | 2026-12-31 已接通登記（僅學科，術科實作不在題庫範圍）；官方僅公告一梯兩卷（檔名 115-2、成果頁稱第一次），PDF 全文未取得、阿摩整卷答案未登入不可見、無第二來源交叉核對，題目待取得官方 PDF 後入庫；不收學習指引練習評量、不收舊制物聯網應用工程師試題冒充 |
| 6 | 其他 iPAS 項目 | 依 §2.1 原則登記 | 有使用者需求或外部 PR 再收，不先囤 |

每新增一項先確認：官方有公告試題＋答案表（沒有就不收）、科目全名與模考規格（題數／分鐘／及格門檻查簡章）、梯次範圍。

## 9. 紅線（法律與商標）

- **不收學習指引範例題**：依法令考試試題（著作權法第 9 條第 1 項第 5 款）可自由利用，但學習指引範例題須分開判斷、可能受保護，一律不收。
- **不冒用商標**：App 名「塗卡練習室」不含 iPAS；不使用 iPAS／經濟部／工研院 logo；商店副標用「歷屆試題模考練習」方向，不寫「官方」。
- **標出處**：每題以 year＋category 標梯次科目；題包 manifest `sourceNote` 與 README 寫明來源為 iPAS 官方公告試題。
- **非官方聲明**（App 內關於頁、商店頁、公開庫 README 常駐）：
  > 本 App 與經濟部產業發展署、財團法人工業技術研究院無合作或授權關係，試題來源為 iPAS 官方公告試題，考試規定以官網簡章為準。
- 2026-12-31 決定不函詢產發署、附聲明先行；解析全為自寫資產，官方答案屬通用符號不受保護，試題附圖屬試題一部分。
- 使用者匯入清單內容權責由使用者自負，App 條款明載。
