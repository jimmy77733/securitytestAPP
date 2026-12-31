#!/usr/bin/env node
/**
 * 題庫驗證：node scripts/validate-banks.mjs（或 npm run validate-banks）
 *
 * 檢查 src/data/banks/*.json（陣列或 { description?, questionGroups?, questions }）：
 * - 每檔題數與十五庫總數（primary / intermediate / ai_primary1 / ai_primary2 / ai1 / ai2 / ai3 / nz_primary1 / nz_primary2 / nz1 / nz2 / bi_primary1 / bi_primary2 / aiot_primary1 / aiot_primary2）
 * - id 全域唯一、questionBank 為十五庫之一、type 為 single / multiple
 * - options 恰 4 個且 id 為 opt_a～opt_d（不重複）
 * - correctAnswers 非空且都在 options 內；single 恰 1 個答案
 * - question / explanation / year / category 非空
 * - questionGroupId（短格式，如 '1'）能以
 *   `${questionBank}_${category}_${year}_${questionGroupId}` 組出對應的
 *   questionGroups[].groupKey（與 src/utils/questionGroupUtils.ts 的
 *   getQuestionGroupKey 相同邏輯；注意早期梯次 year 為 '108' 這類格式，
 *   groupKey 也照該 year 組，不要自行改成 '108-1'）
 * - questionGroups 的 groupKey 不重複、imageIds 對應圖片檔存在
 * - public/question-images/manifest.json 列出的圖片檔都存在
 *   （manifest 不存在或題組圖片缺檔會列為錯誤；有檔案但不在 manifest 只警告）
 *
 * 有錯誤時 exit code 為 1；只有警告時為 0。
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const banksDir = join(root, 'src', 'data', 'banks');
const imagesDir = join(root, 'public', 'question-images');

const VALID_BANKS = ['primary', 'intermediate', 'ai_primary1', 'ai_primary2', 'ai1', 'ai2', 'ai3', 'nz_primary1', 'nz_primary2', 'nz1', 'nz2', 'bi_primary1', 'bi_primary2', 'aiot_primary1', 'aiot_primary2'];
const VALID_OPTION_IDS = ['opt_a', 'opt_b', 'opt_c', 'opt_d'];

const errors = [];
const warnings = [];

// 既有舊資料已知問題（2026-12-31 盤點，非本次新增；列警告不擋驗證，
// 修好後請從清單移除。新題庫出現同類問題仍列錯誤。）
// - single 題多答案：原卷送分/雙答案題，程式端選中其一即算對。
// - options 只有 3 個：舊擷取漏 D 選項，待對原卷補齊。
// - 舊梯次題組 imageIds 指向不存在的 PNG（圖檔當年未入庫）。
const LEGACY_MULTI_ANSWER_SINGLE = new Set([
  'q_intermediate_109-1_p_26', 'q_intermediate_109-1_o_30',
  'q_primary_109-2_s_45', 'q_primary_111-1_s_25', 'q_primary_111-2_s_6',
  'q_primary_111-2_s_14', 'q_primary_112-1_s_49',
]);
// 官方公告試題明載雙答案（非 legacy 資料問題）：single 題選中其一即算對，列警告提醒。
const OFFICIAL_DUAL_ANSWER_SINGLE = new Set([
  'q_nz_primary1_115-3_13',
]);
const LEGACY_THREE_OPTIONS = new Set([
  'q_intermediate_114-1_p_40', 'q_intermediate_114-2_p_24',
]);
const LEGACY_MISSING_GROUP_IMAGE_FILES = new Set([
  'q_intermediate_110-1.json', 'q_intermediate_112-1.json',
  'q_intermediate_112-2.json', 'q_intermediate_113-1.json',
  'q_intermediate_114-1.json', 'q_intermediate_114-2.json',
]);
const countsByBank = Object.fromEntries(VALID_BANKS.map((b) => [b, 0]));
const seenIds = new Map(); // id -> file
const groupKeys = new Map(); // groupKey -> file
const groupImageRefs = []; // { groupKey, imageId, file }
const groupedQuestions = []; // { id, key, file }

function groupKeyOf(q) {
  // 與 getQuestionGroupKey 一致：尾端多餘底線去除
  return `${q.questionBank ?? ''}_${q.category ?? ''}_${q.year ?? ''}_${q.questionGroupId ?? ''}`.replace(/_+$/, '');
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim() !== '';
}

const files = existsSync(banksDir)
  ? readdirSync(banksDir).filter((f) => f.endsWith('.json')).sort()
  : [];
if (files.length === 0) errors.push(`找不到題庫檔：${banksDir}/*.json`);

for (const file of files) {
  let data;
  try {
    data = JSON.parse(readFileSync(join(banksDir, file), 'utf8'));
  } catch (err) {
    errors.push(`${file}: JSON 解析失敗：${err.message}`);
    continue;
  }

  let questions;
  let groups = [];
  if (Array.isArray(data)) {
    questions = data;
  } else if (data && Array.isArray(data.questions)) {
    questions = data.questions;
    groups = Array.isArray(data.questionGroups) ? data.questionGroups : [];
  } else {
    errors.push(`${file}: 格式不符，須為題目陣列或 { questions: [...] }`);
    continue;
  }

  for (const group of groups) {
    if (!group || !isNonEmptyString(group.groupKey)) {
      errors.push(`${file}: questionGroups 有一筆缺少 groupKey`);
      continue;
    }
    if (groupKeys.has(group.groupKey)) {
      errors.push(
        `${file}: groupKey「${group.groupKey}」重複（已出現在 ${groupKeys.get(group.groupKey)}）`
      );
    } else {
      groupKeys.set(group.groupKey, file);
    }
    if (!Array.isArray(group.imageIds)) {
      errors.push(`${file}: 題組「${group.groupKey}」的 imageIds 須為陣列`);
    } else {
      for (const imageId of group.imageIds) {
        groupImageRefs.push({ groupKey: group.groupKey, imageId, file });
      }
    }
    if (!isNonEmptyString(group.contentText) && !(group.imageIds?.length > 0)) {
      warnings.push(`${file}: 題組「${group.groupKey}」沒有 contentText 也沒有 imageIds`);
    }
  }

  const perBankInFile = {};
  for (const [index, q] of questions.entries()) {
    const label = q?.id ? `${file} ${q.id}` : `${file} 第 ${index + 1} 題`;
    if (!q || typeof q !== 'object') {
      errors.push(`${label}: 不是物件`);
      continue;
    }
    if (!isNonEmptyString(q.id)) {
      errors.push(`${label}: 缺少 id`);
    } else if (seenIds.has(q.id)) {
      errors.push(`${label}: id 重複（已出現在 ${seenIds.get(q.id)}）`);
    } else {
      seenIds.set(q.id, file);
    }

    if (!VALID_BANKS.includes(q.questionBank)) {
      errors.push(`${label}: questionBank「${q.questionBank}」不合法，須為 ${VALID_BANKS.join(' / ')}`);
    } else {
      countsByBank[q.questionBank] += 1;
      perBankInFile[q.questionBank] = (perBankInFile[q.questionBank] ?? 0) + 1;
    }

    if (q.type !== 'single' && q.type !== 'multiple') {
      errors.push(`${label}: type「${q.type}」不合法，須為 single / multiple`);
    }
    if (!isNonEmptyString(q.question)) errors.push(`${label}: question 為空`);
    if (!isNonEmptyString(q.explanation)) errors.push(`${label}: explanation 為空`);
    if (!isNonEmptyString(q.year)) errors.push(`${label}: year 為空`);
    if (!isNonEmptyString(q.category)) errors.push(`${label}: category 為空`);

    const options = Array.isArray(q.options) ? q.options : [];
    if (options.length !== 4) {
      const msg = `${label}: options 須恰 4 個，目前 ${options.length} 個`;
      if (LEGACY_THREE_OPTIONS.has(q.id)) warnings.push(`[legacy] ${msg}`);
      else errors.push(msg);
    }
    const optionIds = options.map((o) => o?.id);
    for (const option of options) {
      if (!VALID_OPTION_IDS.includes(option?.id)) {
        errors.push(`${label}: 選項 id「${option?.id}」不合法，須為 opt_a～opt_d`);
      }
      if (!isNonEmptyString(option?.text)) {
        errors.push(`${label}: 選項 ${option?.id} 的 text 為空`);
      }
    }
    if (new Set(optionIds).size !== optionIds.length) {
      errors.push(`${label}: 選項 id 重複（${optionIds.join(', ')}）`);
    }

    const answers = Array.isArray(q.correctAnswers) ? q.correctAnswers : [];
    if (answers.length === 0) {
      errors.push(`${label}: correctAnswers 為空`);
    }
    for (const answer of answers) {
      if (!optionIds.includes(answer)) {
        errors.push(`${label}: correctAnswers「${answer}」不在 options 內`);
      }
    }
    if (q.type === 'single' && answers.length !== 1) {
      const msg = `${label}: single 題須恰 1 個正確答案，目前 ${answers.length} 個`;
      if (LEGACY_MULTI_ANSWER_SINGLE.has(q.id)) warnings.push(`[legacy] ${msg}（送分/雙答案）`);
      else if (OFFICIAL_DUAL_ANSWER_SINGLE.has(q.id)) warnings.push(`[official-dual-answer] ${msg}（官方雙答案）`);
      else errors.push(msg);
    }
    if (q.type === 'multiple' && answers.length === 1) {
      warnings.push(`${label}: multiple 題只有 1 個正確答案，請確認是否應為 single`);
    }

    if (q.questionGroupId !== undefined && q.questionGroupId !== null && q.questionGroupId !== '') {
      groupedQuestions.push({ id: q.id, key: groupKeyOf(q), file });
    }
  }

  const summary = Object.entries(perBankInFile)
    .map(([bank, n]) => `${bank} ${n}`)
    .join('、');
  console.log(`${file}: ${questions.length} 題${summary ? `（${summary}）` : ''}，題組 ${groups.length} 組`);
}

// 題組對應（全部檔案讀完後再比對，題組可能定義在別的檔案）
for (const { id, key, file } of groupedQuestions) {
  if (!groupKeys.has(key)) {
    errors.push(`${file} ${id}: questionGroupId 組出的 groupKey「${key}」找不到對應題組`);
  }
}

// 題組圖片檔存在
for (const { groupKey, imageId, file } of groupImageRefs) {
  const candidates = /\.(png|jpg|jpeg)$/i.test(imageId)
    ? [join(imagesDir, imageId)]
    : [join(imagesDir, `${imageId}.png`), join(imagesDir, `${imageId}.jpg`)];
  if (!candidates.some((p) => existsSync(p))) {
    const msg = `${file}: 題組「${groupKey}」的圖片 ${imageId}.png 不存在於 public/question-images/`;
    if (LEGACY_MISSING_GROUP_IMAGE_FILES.has(file)) warnings.push(`[legacy] ${msg}`);
    else errors.push(msg);
  }
}

// manifest 圖片檔存在
const manifestPath = join(imagesDir, 'manifest.json');
if (!existsSync(manifestPath)) {
  warnings.push('public/question-images/manifest.json 不存在（題目圖片將不會顯示）');
} else {
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    const imageIds = Array.isArray(manifest.imageIds) ? manifest.imageIds : [];
    for (const imageId of imageIds) {
      if (!existsSync(join(imagesDir, `${imageId}.png`))) {
        errors.push(`manifest.json: 圖片 ${imageId}.png 不存在於 public/question-images/`);
      }
    }
    if (existsSync(imagesDir)) {
      const inManifest = new Set(imageIds);
      for (const name of readdirSync(imagesDir)) {
        if (name.endsWith('.png') && !inManifest.has(name.replace(/\.png$/, ''))) {
          warnings.push(`public/question-images/${name} 不在 manifest.json 內（請重新產生 manifest）`);
        }
      }
    }
    console.log(`manifest.json: ${imageIds.length} 張圖片`);
  } catch (err) {
    errors.push(`manifest.json 解析失敗：${err.message}`);
  }
}

const total = VALID_BANKS.reduce((sum, b) => sum + countsByBank[b], 0);
console.log(
  `\n各庫題數：${VALID_BANKS.map((b) => `${b} ${countsByBank[b]}`).join('、')}，總計 ${total} 題，題組 ${groupKeys.size} 組`
);

if (warnings.length > 0) {
  console.log(`\n警告 ${warnings.length} 項：`);
  for (const w of warnings) console.log(`  [warn] ${w}`);
}
if (errors.length > 0) {
  console.log(`\n錯誤 ${errors.length} 項：`);
  for (const e of errors) console.log(`  [error] ${e}`);
  console.log('\n驗證失敗');
  process.exit(1);
}
console.log('\n驗證通過');
