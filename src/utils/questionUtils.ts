import type { Question, QuestionType } from '@/types';

/**
 * 檢查答案是否正確。
 * - 複選題：選取集合須與正確答案完全一致。
 * - 單選題：選中任一正確選項即算對。官方試題偶有雙答案／送分題
 *   （type 為 single 但 correctAnswers 有多個），單選介面只能選一個，
 *   若要求集合完全一致將永遠答不對，故單選以「選中其一」判定。
 */
export function checkAnswer(question: Question, selectedOptions: string[]): boolean {
  if (selectedOptions.length === 0) return false;
  if (question.type === 'single') {
    return selectedOptions.length === 1 && question.correctAnswers.includes(selectedOptions[0]);
  }
  const correct = [...question.correctAnswers].sort();
  const selected = [...selectedOptions].sort();
  if (correct.length !== selected.length) return false;
  return correct.every((id, index) => id === selected[index]);
}

/** 判斷題型（單選或多選） */
export function detectQuestionType(correctAnswersCount: number): QuestionType {
  return correctAnswersCount === 1 ? 'single' : 'multiple';
}

/** 格式化時間（秒數轉為 MM:SS，超過一小時顯示 H:MM:SS） */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const mm = mins.toString().padStart(2, '0');
  const ss = secs.toString().padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** 格式化日期 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * 從題目 id 取題號（尾端數字）供整卷排序，例：q_ai1_115-1_23 → 23。
 * 取不到時回傳極大值，讓它排在最後再以 id 排序。
 */
export function questionNumberFromId(id: string): number {
  const match = id.match(/(\d+)$/);
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
}

/** 整卷排序：依題號由小到大，同題號再依 id */
export function sortByQuestionNumber<T extends { id: string }>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const diff = questionNumberFromId(a.id) - questionNumberFromId(b.id);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
}

/** 選項代號：opt_a → A，opt_b → B；未知格式回傳原 id */
export function optionLabel(optionId: string): string {
  const match = optionId.match(/^opt_([a-z])$/i);
  return match ? match[1].toUpperCase() : optionId;
}
