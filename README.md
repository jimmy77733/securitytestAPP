# securitytestAPP · 塗卡練習室題庫

Open **4,110-question iPAS exam pack library** and bubble-sheet practice platform for certification learners — built to balance timed mock-exam pressure with focused offline review.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/images/cover-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="./docs/images/cover-light.png">
    <img src="./docs/images/cover-light.png" alt="securitytestAPP — 4,110 iPAS exam questions and open pack library" width="100%">
  </picture>
</p>

> **非官方聲明**：本專案為非官方練習工具，與經濟部產業發展署、財團法人工業技術研究院無合作或授權關係。試題來源為 iPAS 官方公告試題；考試規定、場次與簡章內容以 [iPAS 官網公告](https://ipd.nat.gov.tw/ipas/) 為準。

## Companion iOS App — 塗卡練習室 (BubbleSheet)

<p align="center">
  <img src="./docs/images/home-light.png" alt="BubbleSheet Home Light" width="24%">
  <img src="./docs/images/exam-bubble.png" alt="BubbleSheet Exam Bubble Sheet" width="24%">
  <img src="./docs/images/result-stamp.png" alt="BubbleSheet Grading & Stamp" width="24%">
  <img src="./docs/images/pack-manager.png" alt="BubbleSheet Offline Pack Manager" width="24%">
</p>

<details>
<summary>Night reading mode (dark theme preview)</summary>
<p align="center">
  <img src="./docs/images/home-dark.png" alt="BubbleSheet Dark Night Reading Mode" width="32%">
</p>
</details>

*iOS App Status: `in review` on the App Store.*

## Open Pack Distribution (for Apps & Third-Party Tools)

Published via GitHub Releases (`packs-v1.0.0`), always accessible at the latest manifest endpoint:

```text
https://github.com/jimmy77733/securitytestAPP/releases/latest/download/manifest.json
```

Files included:
- `manifest.json` — pack index, versions, question counts, and SHA-256 checksums
- `question-packs.zip` — per-session JSON question banks
- `images.zip` — question and question-group reference figures

## Question Bank Coverage (4,110 Questions)

Sources follow iPAS official published resources across five certifications:
- [AI 應用規劃師 (AIAP)](https://ipd.nat.gov.tw/ipas/certification/AIAP/learning-resources)
- [資訊安全工程師 (ISE)](https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources)
- [淨零碳規劃管理師 (NZ)](https://ipd.nat.gov.tw/ipas/certification/NZ/learning-resources)
- [營運智慧分析師 (OIA)](https://ipd.nat.gov.tw/ipas/certification/OIA/learning-resources) *(registered, pending official PDF verification)*
- [AIoT 應用工程師 (AIOT)](https://ipd.nat.gov.tw/ipas/certification/AIOT/learning-resources) *(written subjects registered, pending official PDF verification)*

Passing threshold is **70** per single-subject mock exam. All explanations in this repo are originally authored (not copied from third-party sites). Full per-session provenance and cross-verification notes are documented inside `src/data/banks/` and the repo's history.

## Highlights

- **Exam & practice modes**: timed mock exams, bubble-sheet marking, bookmarking flags, and instant answer feedback.
- **Import / Export**: load custom JSON packs (with figure attachment support) or export by certification and exam session.
- **Local-first storage**: accounts, attempt snapshots, and favorites persist in browser `localStorage` without remote upload.
- **Automated validation**: run `npm run validate-banks` to verify question counts, unique IDs, answer keys, groups, and image references.

## Quick Start

```bash
npm install
npm run dev
```

Build and run standalone server:

```bash
npm run build
npm run start:standalone   # Serves dist/ & public/ at http://localhost:4173
```

Validate question banks after edits:

```bash
npm run validate-banks
```

See [題庫匯入指南.md](./題庫匯入指南.md) and [題庫匯入說明.md](./題庫匯入說明.md) for JSON schema details.

## License & Attribution

- **Code**: MIT License
- **Exam questions**: sourced from iPAS official published exams (non-official study distribution).
