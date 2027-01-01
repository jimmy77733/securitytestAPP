import type { OrderMode, QuestionBank, TestMode } from '@/types';

/** iPAS 及格門檻（分） */
export const PASS_SCORE = 70;

export interface BankMeta {
  id: QuestionBank;
  name: string;
  shortName: string;
  description: string;
  /** 模考規格：題數 */
  examQuestions: number;
  /** 模考規格：分鐘數 */
  examMinutes: number;
  /**
   * 科目（category）選項；null 表示題庫本身即單一科目，不需選科目。
   * 篩選值以題目 category 欄位為準，這裡是已知科目的顯示順序與短標籤。
   */
  subjects: Array<{ category: string; shortLabel: string }> | null;
  sourceNote: string;
}

export const BANK_META: Record<QuestionBank, BankMeta> = {
  primary: {
    id: 'primary',
    name: '資訊安全工程師初級',
    shortName: '資安初級',
    description: '資訊安全管理概論、資訊安全技術概論',
    examQuestions: 50,
    examMinutes: 75,
    subjects: [
      { category: '資訊安全管理概論', shortLabel: '管理概論' },
      { category: '資訊安全技術概論', shortLabel: '技術概論' },
    ],
    sourceNote: 'iPAS 官方公告試題，108-2～114-2',
  },
  intermediate: {
    id: 'intermediate',
    name: '資訊安全工程師中級',
    shortName: '資安中級',
    description: '資訊安全規劃實務、資訊安全防護實務',
    examQuestions: 40,
    examMinutes: 90,
    subjects: [
      { category: '資訊安全規劃實務', shortLabel: '規劃實務' },
      { category: '資訊安全防護實務', shortLabel: '防護實務' },
    ],
    sourceNote: 'iPAS 官方公告試題，108-1～115-2',
  },
  ai_primary1: {
    id: 'ai_primary1',
    name: 'AI 應用規劃師初級科目 1 人工智慧基礎概論',
    shortName: 'AI 初級科目 1',
    description: '人工智慧基礎概論',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，114-4～115-4',
  },
  ai_primary2: {
    id: 'ai_primary2',
    name: 'AI 應用規劃師初級科目 2 生成式／代理式AI應用與規劃',
    shortName: 'AI 初級科目 2',
    description: '生成式／代理式AI應用與規劃',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，114-4～115-4',
  },
  ai1: {
    id: 'ai1',
    name: 'AI 應用規劃師中級科目 1 人工智慧技術應用與規劃',
    shortName: 'AI 科目 1',
    description: '人工智慧技術應用與規劃',
    examQuestions: 50,
    examMinutes: 90,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，114-2～115-2',
  },
  ai2: {
    id: 'ai2',
    name: 'AI 應用規劃師中級科目 2 大數據處理分析與應用',
    shortName: 'AI 科目 2',
    description: '大數據處理分析與應用',
    examQuestions: 50,
    examMinutes: 90,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，114-2～115-2',
  },
  ai3: {
    id: 'ai3',
    name: 'AI 應用規劃師中級科目 3 機器學習技術與應用',
    shortName: 'AI 科目 3',
    description: '機器學習技術與應用',
    examQuestions: 50,
    examMinutes: 90,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，114-2～115-2',
  },
  nz_primary1: {
    id: 'nz_primary1',
    name: '淨零碳規劃管理師初級科目 1 淨零碳規劃管理基礎概論',
    shortName: '淨零碳初級科目 1',
    description: '淨零碳規劃管理基礎概論',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，115-1～115-3',
  },
  nz_primary2: {
    id: 'nz_primary2',
    name: '淨零碳規劃管理師初級科目 2 淨零碳盤查規範與程序概要',
    shortName: '淨零碳初級科目 2',
    description: '淨零碳盤查規範與程序概要',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，115-1～115-3',
  },
  nz1: {
    id: 'nz1',
    name: '淨零碳規劃管理師中級科目 1 節能減碳技術實務',
    shortName: '淨零碳科目 1',
    description: '節能減碳技術實務',
    examQuestions: 50,
    examMinutes: 90,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，115-1～115-2',
  },
  nz2: {
    id: 'nz2',
    name: '淨零碳規劃管理師中級科目 2 碳管理制度實務',
    shortName: '淨零碳科目 2',
    description: '碳管理制度實務',
    examQuestions: 50,
    examMinutes: 90,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題，115-1～115-2',
  },
  bi_primary1: {
    id: 'bi_primary1',
    name: '營運智慧分析師初級科目 1 營運智慧概論',
    shortName: '營運智慧初級科目 1',
    description: '營運智慧概論',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題 115-2（題目待入庫，見 README）',
  },
  bi_primary2: {
    id: 'bi_primary2',
    name: '營運智慧分析師初級科目 2 經營管理數位化概論',
    shortName: '營運智慧初級科目 2',
    description: '經營管理數位化概論',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題 115-2（題目待入庫，見 README）',
  },
  aiot_primary1: {
    id: 'aiot_primary1',
    name: 'AIoT 應用工程師初級學科科目 1 AIoT基礎概論（僅學科）',
    shortName: 'AIoT 初級學科科目 1',
    description: 'AIoT基礎概論（學科共同科目；術科實作不在題庫範圍）',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題 115-2（僅學科，題目待入庫，見 README）',
  },
  aiot_primary2: {
    id: 'aiot_primary2',
    name: 'AIoT 應用工程師初級學科科目 2 物聯網系統與應用（僅學科）',
    shortName: 'AIoT 初級學科科目 2',
    description: '物聯網系統與應用（學科；術科實作不在題庫範圍）',
    examQuestions: 50,
    examMinutes: 75,
    subjects: null,
    sourceNote: 'iPAS 官方公告試題 115-2（僅學科，題目待入庫，見 README）',
  },
};

/** 十五個內建題庫，顯示順序固定 */
export const QUESTION_BANKS: QuestionBank[] = [
  'primary',
  'intermediate',
  'ai_primary1',
  'ai_primary2',
  'ai1',
  'ai2',
  'ai3',
  'nz_primary1',
  'nz_primary2',
  'nz1',
  'nz2',
  'bi_primary1',
  'bi_primary2',
  'aiot_primary1',
  'aiot_primary2',
];

export function isQuestionBank(value: unknown): value is QuestionBank {
  return (
    value === 'primary' ||
    value === 'intermediate' ||
    value === 'ai_primary1' ||
    value === 'ai_primary2' ||
    value === 'ai1' ||
    value === 'ai2' ||
    value === 'ai3' ||
    value === 'nz_primary1' ||
    value === 'nz_primary2' ||
    value === 'nz1' ||
    value === 'nz2' ||
    value === 'bi_primary1' ||
    value === 'bi_primary2' ||
    value === 'aiot_primary1' ||
    value === 'aiot_primary2'
  );
}

/** 題庫顯示名稱；自訂題庫或舊資料未知值直接回傳原值，確保舊紀錄照常顯示 */
export function bankLabel(bank: string): string {
  return isQuestionBank(bank) ? BANK_META[bank].shortName : bank;
}

export function bankFullName(bank: string): string {
  return isQuestionBank(bank) ? BANK_META[bank].name : bank;
}

/** 模考規格文字，例：「40 題／90 分鐘」；自訂題庫回傳 null */
export function examSpecLabel(bank: string): string | null {
  if (!isQuestionBank(bank)) return null;
  const meta = BANK_META[bank];
  return `${meta.examQuestions} 題／${meta.examMinutes} 分鐘`;
}

/**
 * 範例目標考試場次（首頁倒數卡片）。
 * 以下為範例目標場次（日期為官方考試日範例），使用者可依自己的目標考試
 * 科目與日期調整；倒數即以第一場的日期為目標考試日。
 * 範例中資安中級只列規劃實務一科，因此該卡片對應 intermediate 題庫
 * 並預選規劃實務科目。
 */
export interface ExamSession {
  id: string;
  title: string;
  bank: QuestionBank;
  category?: string;
  dateTime: Date;
  timeLabel: string;
}

export const EXAM_SESSIONS: ExamSession[] = [
  {
    id: 'security-planning',
    title: '資安中級・資訊安全規劃實務',
    bank: 'intermediate',
    category: '資訊安全規劃實務',
    dateTime: new Date(2027, 3, 24, 9, 0),
    timeLabel: '2027-04-24 09:00',
  },
  {
    id: 'ai1-session',
    title: 'AI 應用規劃師中級・科目 1',
    bank: 'ai1',
    dateTime: new Date(2027, 3, 24, 13, 30),
    timeLabel: '2027-04-24 13:30',
  },
  {
    id: 'ai3-session',
    title: 'AI 應用規劃師中級・科目 3',
    bank: 'ai3',
    dateTime: new Date(2027, 3, 24, 15, 30),
    timeLabel: '2027-04-24 15:30',
  },
];

/** 距考試日的天數（以本地日期計算，考試當天為 0，過後為負數） */
export function daysUntilExam(dateTime: Date, now: Date = new Date()): number {
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((startOfDay(dateTime) - startOfDay(now)) / 86400000);
}


/**
 * 計時規則：
 * - 模擬考試（exam）：倒數計時，時間到自動交卷。
 *   整卷用官方規格分鐘數；隨機練習依題數比例換算（無條件進位，至少 1 分鐘）。
 * - 即時檢誤（training）：不倒數、不自動交卷，只顯示已用時間。
 * - 自訂題庫無官方規格，不倒數。
 */
export function computeTimeLimitSec(
  bank: string,
  mode: TestMode,
  orderMode: OrderMode,
  questionCount: number
): number | null {
  if (mode !== 'exam' || !isQuestionBank(bank)) return null;
  const meta = BANK_META[bank];
  if (orderMode === 'full') return meta.examMinutes * 60;
  const minutes = Math.max(1, Math.ceil((meta.examMinutes * questionCount) / meta.examQuestions));
  return minutes * 60;
}
