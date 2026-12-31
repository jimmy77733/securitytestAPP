import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Question, QuestionBank, QuestionGroupContent } from '@/types';
import { QUESTION_BANKS } from '@/data/bankMeta';

export interface QuestionFilter {
  year?: string;
  category?: string;
}

interface QuestionState {
  questions: Question[];
  questionBanks: {
    primary: Question[];
    intermediate: Question[];
    ai_primary1: Question[];
    ai_primary2: Question[];
    ai1: Question[];
    ai2: Question[];
    ai3: Question[];
    nz_primary1: Question[];
    nz_primary2: Question[];
    nz1: Question[];
    nz2: Question[];
    bi_primary1: Question[];
    bi_primary2: Question[];
    aiot_primary1: Question[];
    aiot_primary2: Question[];
    [key: string]: Question[]; // 支援自定義題庫
  };
  /** 題組內容（依 groupKey 對應），不持久化，由題庫載入時填入 */
  questionGroupsMap: Record<string, QuestionGroupContent>;

  loadQuestions: (bank: QuestionBank | string, questions: Question[]) => void;
  loadQuestionGroups: (groups: QuestionGroupContent[]) => void;
  getQuestions: (bank: QuestionBank | string) => Question[];
  getQuestionGroupContent: (groupKey: string) => QuestionGroupContent | undefined;
  getFilteredQuestions: (bank: QuestionBank | string, filter?: QuestionFilter) => Question[];
  getRandomQuestions: (
    bank: QuestionBank | string,
    count: number,
    yearFilter?: string,
    categoryFilter?: string,
    shuffle?: boolean
  ) => Question[];
  getAvailableYears: (bank: QuestionBank | string) => string[];
  getAvailableCategories: (bank: QuestionBank | string) => string[];
  getAllBanks: () => string[];
}

function emptyBanks(): QuestionState['questionBanks'] {
  return { primary: [], intermediate: [], ai_primary1: [], ai_primary2: [], ai1: [], ai2: [], ai3: [], nz_primary1: [], nz_primary2: [], nz1: [], nz2: [], bi_primary1: [], bi_primary2: [], aiot_primary1: [], aiot_primary2: [] };
}

/**
 * 舊版 localStorage 可能只有部分內建庫（primary / intermediate，或再加 ai1 / ai3）：
 * 合併時補上缺少的內建庫空陣列（ai_primary1 / ai_primary2 等，之後由題庫載入填入），
 * 自訂題庫與既有兩庫內容原樣保留。
 */
function mergePersistedBanks(
  persisted: Record<string, Question[]> | undefined | null
): QuestionState['questionBanks'] {
  const merged = emptyBanks();
  if (persisted && typeof persisted === 'object') {
    for (const [key, value] of Object.entries(persisted)) {
      if (Array.isArray(value)) merged[key] = value;
    }
  }
  for (const bank of QUESTION_BANKS) {
    if (!Array.isArray(merged[bank])) merged[bank] = [];
  }
  return merged;
}

function flattenBanks(banks: QuestionState['questionBanks']): Question[] {
  return Object.values(banks).flat();
}

/** Fisher–Yates 洗牌（不改動原陣列） */
export function shuffleQuestions(list: Question[]): Question[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** 梯次排序：'108' < '108-2' < '112-2'，以數字逐段比較 */
export function compareYear(a: string, b: string): number {
  const pa = a.split('-').map((s) => parseInt(s, 10));
  const pb = b.split('-').map((s) => parseInt(s, 10));
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return a.localeCompare(b);
}

export const useQuestionStore = create<QuestionState>()(
  persist(
    (set, get) => ({
      questions: [],
      questionBanks: emptyBanks(),
      questionGroupsMap: {},

      loadQuestions: (bank, questions) => {
        set((state) => {
          const questionBanks = { ...state.questionBanks, [bank]: questions };
          return { questionBanks, questions: flattenBanks(questionBanks) };
        });
      },

      loadQuestionGroups: (groups) => {
        if (!groups.length) return;
        set((state) => {
          const next = { ...state.questionGroupsMap };
          groups.forEach((g) => {
            if (g?.groupKey) next[g.groupKey] = g;
          });
          return { questionGroupsMap: next };
        });
      },

      getQuestionGroupContent: (groupKey) => get().questionGroupsMap[groupKey],

      getQuestions: (bank) => get().questionBanks[bank] || [],

      getFilteredQuestions: (bank, filter) => {
        let list = get().questionBanks[bank] || [];
        if (filter?.year) list = list.filter((q) => q.year === filter.year);
        if (filter?.category) list = list.filter((q) => q.category === filter.category);
        return list;
      },

      getRandomQuestions: (bank, count, yearFilter, categoryFilter, shuffle = true) => {
        const filtered = get().getFilteredQuestions(bank, {
          year: yearFilter || undefined,
          category: categoryFilter || undefined,
        });
        const list = shuffle ? shuffleQuestions(filtered) : [...filtered];
        return list.slice(0, Math.min(count, list.length));
      },

      getAvailableYears: (bank) => {
        const questions = get().questionBanks[bank] || [];
        const years = new Set(questions.map((q) => q.year).filter(Boolean) as string[]);
        return Array.from(years).sort(compareYear);
      },

      getAvailableCategories: (bank) => {
        const questions = get().questionBanks[bank] || [];
        const categories = new Set(questions.map((q) => q.category).filter(Boolean) as string[]);
        return Array.from(categories).sort((a, b) => a.localeCompare(b, 'zh-Hant'));
      },

      getAllBanks: () => Object.keys(get().questionBanks),
    }),
    {
      name: 'question-storage',
      version: 3,
      partialize: (state) => ({ questionBanks: state.questionBanks }),
      migrate: (persistedState) => {
        const state = (persistedState ?? {}) as { questionBanks?: Record<string, Question[]> };
        return { questionBanks: mergePersistedBanks(state.questionBanks) };
      },
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as { questionBanks?: Record<string, Question[]> };
        const questionBanks = mergePersistedBanks(persisted.questionBanks);
        return { ...currentState, questionBanks, questions: flattenBanks(questionBanks) };
      },
    }
  )
);
