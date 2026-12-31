#!/usr/bin/env node
/**
 * build-packs.mjs — 題包打包（packs-vX.Y.Z）
 *
 * 依 docs/app-handoff/DATA-SCHEMA.md §5 與 ARCHITECTURE.md §2 產出：
 *   manifest.json        題包索引（每包/每圖 archiveEntry、sizeBytes、SHA-256）
 *   question-packs.zip   packs/q_<bank>_<梯次>.json（正規化為物件頂層）
 *   images.zip           images/<imageId>.png（public/question-images/manifest.json 列出者）
 *
 * 用法：
 *   node scripts/build-packs.mjs --version 1.1.0 --out <輸出目錄> [--new-banks ai2,nz1]
 *
 * - 題庫名稱/模考規格/顯示順序讀 src/data/bankMeta.ts（單一真相來源），不另維護一份表。
 * - 0 題的已登記題庫（題目待入庫）不產題包，列在 manifest.emptyBanks 註明，避免 App 下載空包。
 * - zip 為確定性產出：條目順序固定、時間戳取 generatedAt（Asia/Taipei）、deflate level 9。
 * - 本腳本只產檔，不發布 Release；發布與 release-notes 由維護者處理。
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BANKS_DIR = join(ROOT, 'src/data/banks');
const IMAGES_DIR = join(ROOT, 'public/question-images');
const REPO = 'jimmy77733/securitytestAPP';

// ---------- args ----------
const args = process.argv.slice(2);
function argValue(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}
const VERSION = argValue('--version');
if (!VERSION || !/^\d+\.\d+\.\d+$/.test(VERSION)) {
  console.error('用法: node scripts/build-packs.mjs --version X.Y.Z --out <目錄> [--new-banks a,b]');
  process.exit(1);
}
const OUT = resolve(argValue('--out', join(ROOT, 'dist', `packs-v${VERSION}`)));
const NEW_BANKS = new Set((argValue('--new-banks', '') || '').split(',').filter(Boolean));
const TAG = `packs-v${VERSION}`;

// generatedAt：Asia/Taipei（UTC+8，無夏令時間）
const nowTaipei = new Date(Date.now() + 8 * 3600 * 1000);
const pad = (n) => String(n).padStart(2, '0');
const GENERATED_AT =
  `${nowTaipei.getUTCFullYear()}-${pad(nowTaipei.getUTCMonth() + 1)}-${pad(nowTaipei.getUTCDate())}` +
  `T${pad(nowTaipei.getUTCHours())}:${pad(nowTaipei.getUTCMinutes())}:${pad(nowTaipei.getUTCSeconds())}+08:00`;
const DATE = GENERATED_AT.slice(0, 10);

// ---------- bankMeta 解析 ----------
function parseBankMeta() {
  const src = readFileSync(join(ROOT, 'src/data/bankMeta.ts'), 'utf8');
  const orderMatch = src.match(/export const QUESTION_BANKS[^=]*=\s*\[([\s\S]*?)\];/);
  if (!orderMatch) throw new Error('bankMeta.ts: 找不到 QUESTION_BANKS');
  const order = [...orderMatch[1].matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]);

  const meta = {};
  // 每庫區塊：  <id>: { ... sourceNote: '...',\n  },
  const blockRe = /^ {2}([a-z0-9_]+): \{([\s\S]*?)^ {2}\},/gm;
  for (const m of src.matchAll(blockRe)) {
    const [, id, body] = m;
    const str = (key) => {
      const mm = body.match(new RegExp(`${key}: '([^']*)'`));
      return mm ? mm[1] : null;
    };
    const num = (key) => {
      const mm = body.match(new RegExp(`${key}: (\\d+)`));
      return mm ? Number(mm[1]) : null;
    };
    let subjects = null;
    if (!/subjects: null/.test(body)) {
      subjects = [...body.matchAll(/category: '([^']*)'/g)].map((x) => x[1]);
    }
    meta[id] = {
      id,
      name: str('name'),
      description: str('description'),
      examQuestions: num('examQuestions'),
      examMinutes: num('examMinutes'),
      subjects,
    };
    if (!meta[id].name || meta[id].examQuestions == null || meta[id].examMinutes == null) {
      throw new Error(`bankMeta.ts: ${id} 欄位解析不完整`);
    }
  }
  for (const id of order) if (!meta[id]) throw new Error(`bankMeta.ts: ${id} 無 BANK_META 區塊`);
  return { order, meta };
}

// ---------- zip（確定性、無外部相依） ----------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function dosDateTime(d) {
  const time = (d.getUTCHours() << 11) | (d.getUTCMinutes() << 5) | (d.getUTCSeconds() >> 1);
  const date =
    ((d.getUTCFullYear() - 1980) << 9) | ((d.getUTCMonth() + 1) << 5) | d.getUTCDate();
  return { time, date };
}
function buildZip(entries) {
  // entries: [{name, data:Buffer}]
  const { time, date } = dosDateTime(nowTaipei);
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const crc = crc32(e.data);
    const compressed = deflateRawSync(e.data, { level: 9 });
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(e.data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, nameBuf, compressed);

    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(time, 12);
    cen.writeUInt16LE(date, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(compressed.length, 20);
    cen.writeUInt32LE(e.data.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, nameBuf);
    offset += local.length + nameBuf.length + compressed.length;
  }
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, centralBuf, end]);
}

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// ---------- 主流程 ----------
const { order, meta } = parseBankMeta();
const imageManifest = JSON.parse(readFileSync(join(IMAGES_DIR, 'manifest.json'), 'utf8'));
const imageIds = new Set(imageManifest.imageIds);
const imageData = new Map();
for (const id of [...imageIds].sort()) {
  imageData.set(id, readFileSync(join(IMAGES_DIR, `${id}.png`)));
}

// 掃題庫檔
const filesByBank = new Map(order.map((id) => [id, []]));
for (const file of readdirSync(BANKS_DIR).sort()) {
  const m = file.match(/^q_(.+)_(\d+-\d+)\.json$/);
  if (!m) continue;
  const [, bank, year] = m;
  if (!filesByBank.has(bank)) throw new Error(`未知題庫 ${bank}（${file}），請先在 bankMeta 登記`);
  filesByBank.get(bank).push({ file, year });
}

const packs = [];
const packEntries = [];
const seenQuestionIds = new Set();
let totalQuestions = 0;
let totalGroups = 0;

for (const bank of order) {
  const bankMeta = meta[bank];
  const files = filesByBank.get(bank).sort((a, b) => a.year.localeCompare(b.year));
  for (const { file, year } of files) {
    const raw = JSON.parse(readFileSync(join(BANKS_DIR, file), 'utf8'));
    let normalized;
    if (Array.isArray(raw)) {
      // 純陣列形態（primary）正規化為物件頂層（DATA-SCHEMA §1.1）
      const [y, n] = year.split('-');
      const description =
        bank === 'primary'
          ? `${y}年度第${n}次初級資訊安全工程師能力鑑定試題 - 科目1:資訊安全管理概論；` +
            `${y}年度第${n}次初級資訊安全工程師能力鑑定試題 - 科目2:資訊安全技術概論`
          : `${bankMeta.name} ${year}`;
      normalized = { description, questionGroups: [], questions: raw };
    } else {
      normalized = {
        description: raw.description ?? `${bankMeta.name} ${year}`,
        questionGroups: raw.questionGroups ?? [],
        questions: raw.questions,
      };
    }
    const questions = normalized.questions;
    const groups = normalized.questionGroups;
    for (const q of questions) {
      if (q.questionBank !== bank) throw new Error(`${file}: 題目 ${q.id} questionBank=${q.questionBank} 與檔名不符`);
      if (seenQuestionIds.has(q.id)) throw new Error(`題目 id 重複: ${q.id}`);
      seenQuestionIds.add(q.id);
    }
    totalQuestions += questions.length;
    totalGroups += groups.length;

    // 附圖：題組 imageIds（存在者）＋題目 id 對應圖；題組引用但缺檔者列 missingImages
    const packImageIds = new Set();
    const missingImages = new Set();
    for (const g of groups) {
      for (const id of g.imageIds ?? []) {
        if (imageIds.has(id)) packImageIds.add(id);
        else missingImages.add(id);
      }
    }
    for (const q of questions) if (imageIds.has(q.id)) packImageIds.add(q.id);

    const packJson = Buffer.from(JSON.stringify(normalized, null, 2) + '\n', 'utf8');
    const archiveEntry = `packs/${file}`;
    packEntries.push({ name: archiveEntry, data: packJson });

    const [y, n] = year.split('-');
    packs.push({
      packId: `${bank}-${year}`,
      questionBank: bank,
      bankName: bankMeta.name,
      category: bankMeta.subjects ?? questions[0]?.category ?? bankMeta.description,
      year,
      dataYear: year,
      version: VERSION,
      questionCount: questions.length,
      groupCount: groups.length,
      examQuestions: bankMeta.examQuestions,
      examMinutes: bankMeta.examMinutes,
      file: {
        name: file,
        archiveEntry,
        sizeBytes: packJson.length,
        sha256: sha256(packJson),
      },
      images: [...packImageIds].sort().map((id) => ({
        imageId: id,
        archiveEntry: `images/${id}.png`,
        sizeBytes: imageData.get(id).length,
        sha256: sha256(imageData.get(id)),
      })),
      imagesComplete: missingImages.size === 0,
      missingImages: [...missingImages].sort(),
      minAppVersion: '1.0.0',
      sourceNote: `iPAS 官方公告試題 ${y} 年度第 ${n} 次`,
      changelog: NEW_BANKS.has(bank)
        ? [{ version: VERSION, date: DATE, note: `新增題包（${TAG}）` }]
        : [],
    });
  }
}

// 0 題已登記題庫：不產包，manifest 註明
const emptyBanks = order
  .filter((bank) => filesByBank.get(bank).length === 0)
  .map((bank) => ({
    questionBank: bank,
    bankName: meta[bank].name,
    category: meta[bank].description,
    questionCount: 0,
    status: 'pending',
    note: '題目待官方公告試題 PDF 入庫，本版不含題包',
  }));

// 每張圖都應被至少一包引用，否則警告（不擋打包）
const referenced = new Set(packs.flatMap((p) => p.images.map((i) => i.imageId)));
for (const id of imageIds) {
  if (!referenced.has(id)) console.warn(`警告: 圖片 ${id} 未被任何題包引用`);
}

const questionPacksZip = buildZip(packEntries);
const imagesZip = buildZip(
  [...imageData.entries()].map(([id, data]) => ({ name: `images/${id}.png`, data })),
);

const manifest = {
  manifestVersion: 1,
  version: VERSION,
  generatedAt: GENERATED_AT,
  app: { name: '塗卡練習室', minAppVersion: '1.0.0' },
  release: { tag: TAG },
  totals: {
    packCount: packs.length,
    questionCount: totalQuestions,
    groupCount: totalGroups,
    imageCount: imageData.size,
  },
  archives: [
    {
      name: 'question-packs.zip',
      url: `https://github.com/${REPO}/releases/download/${TAG}/question-packs.zip`,
      sizeBytes: questionPacksZip.length,
      sha256: sha256(questionPacksZip),
    },
    {
      name: 'images.zip',
      url: `https://github.com/${REPO}/releases/download/${TAG}/images.zip`,
      sizeBytes: imagesZip.length,
      sha256: sha256(imagesZip),
    },
  ],
  packs,
  emptyBanks,
};

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'question-packs.zip'), questionPacksZip);
writeFileSync(join(OUT, 'images.zip'), imagesZip);
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

console.log(`packs-v${VERSION} -> ${OUT}`);
console.log(
  `題包 ${packs.length} 包、${totalQuestions} 題、${totalGroups} 題組、${imageData.size} 張圖；` +
    `0 題題庫 ${emptyBanks.length} 個（${emptyBanks.map((b) => b.questionBank).join(', ') || '無'}）`,
);
for (const a of manifest.archives) console.log(`${a.name} ${a.sizeBytes} bytes sha256=${a.sha256}`);
