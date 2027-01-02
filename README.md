# securitytestAPP · 塗卡練習室題庫

Open **4,110-question iPAS exam pack library** and bubble-sheet practice platform for certification learners — built to balance timed mock-exam pressure with focused offline review.  
專為高效學習設計的 **iPAS 題庫練習平台與公開題包庫（共 4,110 題）**，平衡「模擬考試壓力感」與「練習模式學習效率」。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/images/cover-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/images/cover-light.png">
    <img src="./docs/images/cover-light.png" alt="securitytestAPP — 4,110 iPAS exam questions and open pack library" width="100%">
  </picture>
</p>

> **Unofficial Notice · 非官方聲明**：This is an unofficial study tool with no affiliation or endorsement from IDB/MOEA or ITRI. Questions come from official published iPAS exams; always defer to the [official iPAS portal](https://ipd.nat.gov.tw/ipas/) for rules and schedules.  
> 本專案為非官方練習工具，與經濟部產業發展署、財團法人工業技術研究院無合作或授權關係。試題來源為 iPAS 官方公告試題；考試規定、場次與簡章內容以 iPAS 官網公告為準。

## Companion iOS App — 塗卡練習室 (BubbleSheet)

<p align="center">
  <img src="./docs/images/home-light.png" alt="BubbleSheet Home Light" width="24%">
  <img src="./docs/images/exam-bubble.png" alt="BubbleSheet Exam Bubble Sheet" width="24%">
  <img src="./docs/images/result-stamp.png" alt="BubbleSheet Grading & Stamp" width="24%">
  <img src="./docs/images/pack-manager.png" alt="BubbleSheet Offline Pack Manager" width="24%">
</p>

<details>
<summary>Night reading mode · 夜讀牛皮紙深色模式預覽</summary>
<p align="center">
  <img src="./docs/images/home-dark.png" alt="BubbleSheet Dark Night Reading Mode" width="32%">
</p>
</details>

*iOS App Status · 上架狀態：`in review` on the App Store（審查中）.*

## Open Pack Distribution · 公開題包下載（供 App／第三方工具取用）

Published via GitHub Releases (`packs-v1.0.0`), always pointing to the latest manifest:

```text
https://github.com/jimmy77733/securitytestAPP/releases/latest/download/manifest.json
```

Files included / 包含檔案：
- `manifest.json` — pack index, version info, question counts, and SHA-256 checksums（題包清單與驗證雜湊）
- `question-packs.zip` — per-session JSON question banks（各梯次題包 JSON）
- `images.zip` — question and question-group reference figures（題目／題組附圖）

取用流程：先下載 `manifest.json` 確認版本與檔案清單，再依清單下載 `question-packs.zip` 與 `images.zip`。

## Question Bank Coverage · 題庫範圍（共 4,110 題）

Official learning resources / 官方學習資源來源：
- [AI 應用規劃師 (AIAP)](https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources)
- [資訊安全工程師 (ISE)](https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources)
- [淨零碳規劃管理師 (NZ)](https://ipd.nat.gov.tw/ipas/certification/NZ/learning-resources)
- [營運智慧分析師 (OIA)](https://ipd.nat.gov.tw/ipas/certification/OIA/learning-resources) *(registered, pending official PDF / 已登記待官方 PDF 核對)*
- [AIoT 應用工程師 (AIOT)](https://ipd.nat.gov.tw/ipas/certification/AIOT/learning-resources) *(written subjects registered / 僅學科已登記待核對)*

Passing threshold is **70** per single-subject mock exam（單科模考及格門檻 70 分；未實作同時報考兩科平均規則）. All explanations are originally authored (解析皆為自寫，未抄第三方解析).

## Highlights · 功能重點

- **Exam & practice modes / 模考與練習雙模式**: timed mock exams, bubble-sheet marking, flags, and instant feedback.
- **Import & Export / 匯入與匯出**: load custom JSON packs with image attachments, or export by certification and exam session.
- **Local-first storage / 本機離線儲存**: accounts, attempt snapshots, and favorites stay in browser `localStorage` without remote upload.
- **Automated validation / 題庫自動驗證**: `npm run validate-banks` checks counts, unique IDs, answer keys, groups, and image assets.

## Quick Start · 快速開始

```bash
npm install
npm run dev
```

Build and run standalone server · 建置並以獨立伺服器啟動：

```bash
npm run build
npm run start:standalone   # Serves dist/ & public/ at http://localhost:4173
```

Validate question banks after edits · 修改題庫後驗證：

```bash
npm run validate-banks
```

Schema docs · 格式文件：[題庫匯入指南.md](./題庫匯入指南.md) · [題庫匯入說明.md](./題庫匯入說明.md)

## License & Attribution · 授權與出處

- **Code / 程式碼**: MIT License
- **Exam questions / 試題來源**: iPAS official published exams (non-official study distribution / 非官方學習整理，不含第三方解析).
