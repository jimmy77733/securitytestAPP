import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TestRecord, Question, UserAnswer, TestMode, QuestionBank, OrderMode } from '@/types';
import { PASS_SCORE } from '@/data/bankMeta';

export interface CurrentTest {
  mode: TestMode;
  questionBank: QuestionBank;
  questions: Question[];
  currentQuestionIndex: number;
  answers: UserAnswer[];
  startTime: number;
  /** 倒數上限（秒）；null 表示不計時（即時檢誤只顯示已用時間） */
  timeLimitSec: number | null;
  category?: string;
  year?: string;
  orderMode?: OrderMode;
}

export interface StartTestOptions {
  timeLimitSec?: number | null;
  category?: string;
  year?: string;
  orderMode?: OrderMode;
}

interface TestState {
  currentTest: CurrentTest | null;
  testRecords: TestRecord[];

  startTest: (
    mode: TestMode,
    questionBank: QuestionBank,
    questions: Question[],
    options?: StartTestOptions
  ) => void;
  submitAnswer: (questionId: string, selectedOptions: string[], isCorrect: boolean) => void;
  goToQuestion: (index: number) => void;
  finishTest: (userId: string, completedAt?: string, timedOut?: boolean) => TestRecord | null;
  addTestRecord: (record: TestRecord) => void;
  getTestRecords: (userId: string) => TestRecord[];
  getTestRecord: (recordId: string) => TestRecord | undefined;
  removeTestRecord: (recordId: string) => void;
}

export const useTestStore = create<TestState>()(
  persist(
    (set, get) => ({
      currentTest: null,
      testRecords: [],

      startTest: (mode, questionBank, questions, options) => {
        set({
          currentTest: {
            mode,
            questionBank,
            questions,
            currentQuestionIndex: 0,
            answers: [],
            startTime: Date.now(),
            timeLimitSec: options?.timeLimitSec ?? null,
            category: options?.category,
            year: options?.year,
            orderMode: options?.orderMode,
          },
        });
      },

      submitAnswer: (questionId, selectedOptions, isCorrect) => {
        const state = get();
        if (!state.currentTest) return;

        // 空選取視為未作答：移除既有答案，避免「已作答數」誤計
        if (selectedOptions.length === 0) {
          if (!state.currentTest.answers.some((a) => a.questionId === questionId)) return;
          set({
            currentTest: {
              ...state.currentTest,
              answers: state.currentTest.answers.filter((a) => a.questionId !== questionId),
            },
          });
          return;
        }

        const newAnswer: UserAnswer = {
          questionId,
          selectedOptions,
          isCorrect,
          answeredAt: new Date().toISOString(),
        };
        const existingIndex = state.currentTest.answers.findIndex((a) => a.questionId === questionId);
        const newAnswers = [...state.currentTest.answers];
        if (existingIndex >= 0) newAnswers[existingIndex] = newAnswer;
        else newAnswers.push(newAnswer);

        set({ currentTest: { ...state.currentTest, answers: newAnswers } });
      },

      goToQuestion: (index) => {
        const state = get();
        if (!state.currentTest) return;
        if (index < 0 || index >= state.currentTest.questions.length) return;
        set({ currentTest: { ...state.currentTest, currentQuestionIndex: index } });
      },

      finishTest: (userId, completedAt, timedOut = false) => {
        const state = get();
        if (!state.currentTest) return null;

        const { questions, answers, startTime, mode, questionBank, category, year, orderMode } =
          state.currentTest;
        const completedAtStr = completedAt ?? new Date().toISOString();
        const answerMap = new Map(answers.map((a) => [a.questionId, a]));

        // 補齊未作答題目：沒在 answers 裡的題目視為「未作答」，計為錯誤
        const fullAnswers: UserAnswer[] = questions.map((q) => {
          const existing = answerMap.get(q.id);
          if (existing && existing.selectedOptions.length > 0) return existing;
          return {
            questionId: q.id,
            selectedOptions: [],
            isCorrect: false,
            answeredAt: completedAtStr,
            unanswered: true,
          };
        });

        const duration = Math.max(0, Math.floor((Date.now() - startTime) / 1000));
        const correctCount = fullAnswers.filter((a) => a.isCorrect).length;
        const totalQuestions = questions.length;
        const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
        const passed = score >= PASS_SCORE;

        const record: TestRecord = {
          id: `record_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,
          userId,
          questionBank,
          mode,
          questions,
          answers: fullAnswers,
          score,
          totalQuestions,
          correctCount,
          duration,
          completedAt: completedAtStr,
          passed,
          category,
          year,
          orderMode,
          timedOut,
        };

        set((prevState) => ({
          testRecords: [...prevState.testRecords, record],
          currentTest: null,
        }));
        return record;
      },

      addTestRecord: (record) => {
        set((state) => ({ testRecords: [...state.testRecords, record] }));
      },

      getTestRecords: (userId) => get().testRecords.filter((r) => r.userId === userId),

      getTestRecord: (recordId) => get().testRecords.find((r) => r.id === recordId),

      removeTestRecord: (recordId) => {
        set((state) => ({
          testRecords: state.testRecords.filter((r) => r.id !== recordId),
        }));
      },
    }),
    {
      name: 'test-storage',
      // 舊紀錄（primary / intermediate、無 category 等新欄位）原樣保留，不需遷移
    }
  )
);
