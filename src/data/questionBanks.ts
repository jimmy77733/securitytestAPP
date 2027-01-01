/**
 * 題庫載入：從 src/data/banks/*.json 分檔載入十五個內建題庫
 * （primary 資安初級、intermediate 資安中級、ai_primary1 AI 初級科目 1、
 * ai_primary2 AI 初級科目 2、ai1 AI 中級科目 1、ai2 AI 中級科目 2、ai3 AI 中級科目 3、
 * nz_primary1 淨零碳初級科目 1、nz_primary2 淨零碳初級科目 2、nz1 淨零碳中級科目 1、nz2 淨零碳中級科目 2、
 * bi_primary1 營運智慧初級科目 1、bi_primary2 營運智慧初級科目 2、
 * aiot_primary1 AIoT 初級學科科目 1、aiot_primary2 AIoT 初級學科科目 2）。
 * 支援格式：陣列 Question[] 或 { description?, questions: Question[], questionGroups?: QuestionGroupContent[] }
 * 題目依 questionBank 欄位分庫；不屬於十五庫的題目不載入（自訂題庫走匯入流程）。
 */

import { loadQuestionBank } from '@/utils/questionLoader';
import { useQuestionStore } from '@/store/questionStore';
import { QUESTION_BANKS, isQuestionBank } from '@/data/bankMeta';
import type { Question, QuestionBank, QuestionGroupContent } from '@/types';

type BankFile =
  | Question[]
  | { description?: string; questions: Question[]; questionGroups?: QuestionGroupContent[] };

type BankModule = { default: BankFile };

const bankModules = (
  import.meta as unknown as {
    glob: (p: string, o?: { eager?: boolean }) => Record<string, BankModule>;
  }
).glob('./banks/*.json', { eager: true });

function loadAllQuestionBanks(): Record<QuestionBank, number> {
  const byBank: Record<QuestionBank, Question[]> = {
    primary: [],
    intermediate: [],
    ai_primary1: [],
    ai_primary2: [],
    ai1: [],
    ai2: [],
    ai3: [],
    nz_primary1: [],
    nz_primary2: [],
    nz1: [],
    nz2: [],
    bi_primary1: [],
    bi_primary2: [],
    aiot_primary1: [],
    aiot_primary2: [],
  };
  const { loadQuestionGroups } = useQuestionStore.getState();

  // 依檔名排序，確保同庫題目順序穩定（整卷再依題號排序）
  for (const key of Object.keys(bankModules).sort()) {
    const raw = bankModules[key]?.default;
    let list: Question[] = [];
    if (Array.isArray(raw)) {
      list = raw;
    } else if (raw && typeof raw === 'object' && Array.isArray(raw.questions)) {
      list = raw.questions;
      if (raw.questionGroups?.length) loadQuestionGroups(raw.questionGroups);
    }
    for (const question of list) {
      if (isQuestionBank(question.questionBank)) {
        byBank[question.questionBank].push(question);
      } else {
        console.warn(`題目 ${question.id} 的 questionBank「${question.questionBank}」不在十五庫內，已略過`);
      }
    }
  }

  const counts = {} as Record<QuestionBank, number>;
  for (const bank of QUESTION_BANKS) {
    loadQuestionBank(bank, byBank[bank]);
    counts[bank] = byBank[bank].length;
  }

  console.log('題庫載入完成:', counts);
  return counts;
}

export { loadAllQuestionBanks };
