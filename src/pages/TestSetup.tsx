import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useQuestionStore, shuffleQuestions } from '@/store/questionStore';
import { useBankStore } from '@/store/bankStore';
import { Button } from '@/components/Button';
import { PaperSheet, Perforation } from '@/components/desk/PaperSheet';
import { SUBJECT_COLOR } from '@/components/desk/subjectColor';
import { BottomSheet } from '@/components/desk/BottomSheet';
import { BANK_META, PASS_SCORE, computeTimeLimitSec, isQuestionBank } from '@/data/bankMeta';
import { sortByQuestionNumber } from '@/utils/questionUtils';
import type { OrderMode, TestMode } from '@/types';
import './TestSetup.css';

/** 泡泡單選列（出題方式／測驗模式共用塗卡語言） */
const RadioRow: React.FC<{
  title: string;
  desc: string;
  checked: boolean;
  onClick: () => void;
}> = ({ title, desc, checked, onClick }) => (
  <button
    type="button"
    role="radio"
    aria-checked={checked}
    className={`setup-radio-row ${checked ? 'checked' : ''}`}
    onClick={onClick}
  >
    <span className="setup-radio-bubble" aria-hidden="true">
      <span className="setup-radio-fill" />
    </span>
    <span className="setup-radio-main">
      <span className="setup-radio-title">
        <span className="dk-highlight-sweep">{title}</span>
      </span>
      <span className="setup-radio-desc">{desc}</span>
    </span>
  </button>
);

export const TestSetup: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bank } = useParams<{ bank: string }>();
  const { currentUser } = useUserStore();
  const questionBanks = useQuestionStore((s) => s.questionBanks);
  const { getAvailableYears, getAvailableCategories, getFilteredQuestions } = useQuestionStore();
  const { getBanks } = useBankStore();

  const meta = bank && isQuestionBank(bank) ? BANK_META[bank] : null;
  const questions = bank ? questionBanks[bank] ?? [] : [];
  const availableYears = bank ? getAvailableYears(bank) : [];
  const availableCategories = bank ? getAvailableCategories(bank) : [];
  const preselectedCategory = (location.state as { category?: string } | null)?.category;

  const subjectOptions = useMemo(() => {
    if (!meta?.subjects) return [];
    const known = meta.subjects.filter((s) => availableCategories.includes(s.category));
    const extras = availableCategories
      .filter((c) => !meta.subjects?.some((s) => s.category === c))
      .map((c) => ({ category: c, shortLabel: c }));
    return [...known, ...extras];
    // availableCategories 每次 render 都是新陣列，內容以 join 為準
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta, availableCategories.join('|')]);

  const latestYear = availableYears.length ? availableYears[availableYears.length - 1] : '';
  const [orderMode, setOrderMode] = useState<OrderMode>('full');
  const [mode, setMode] = useState<TestMode>('exam');
  const [selectedYear, setSelectedYear] = useState<string>(latestYear);
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    if (preselectedCategory && availableCategories.includes(preselectedCategory)) {
      return preselectedCategory;
    }
    return subjectOptions[0]?.category ?? '';
  });
  const [randomCount, setRandomCount] = useState<number>(meta?.examQuestions ?? 20);
  const [setupMessage, setSetupMessage] = useState('');
  const [picker, setPicker] = useState<'none' | 'year' | 'category'>('none');

  if (!currentUser || !bank) {
    navigate('/home');
    return null;
  }

  const bankOption = getBanks().find((b) => b.value === bank);
  const bankName = meta ? meta.name : bankOption?.name || bank;
  const needsCategory = Boolean(meta?.subjects);
  const effectiveCategory = needsCategory ? selectedCategory : '';
  const effectiveYear = selectedYear;
  const subjectColor = SUBJECT_COLOR[bank] ?? 'var(--subj-basic)';

  const pool = getFilteredQuestions(bank, {
    year: effectiveYear || undefined,
    category: effectiveCategory || undefined,
  });
  const plannedCount =
    orderMode === 'full' ? pool.length : Math.min(Math.max(1, randomCount || 1), pool.length);
  const timeLimitSec = computeTimeLimitSec(bank, mode, orderMode, plannedCount);

  const fullIncomplete =
    orderMode === 'full' && (!selectedYear || (needsCategory && !selectedCategory));

  const handleStart = () => {
    setSetupMessage('');
    if (questions.length === 0) {
      setSetupMessage('此題庫尚無題目，請先匯入題目後再開始測驗。');
      return;
    }
    if (fullIncomplete) {
      setSetupMessage(needsCategory ? '整卷作答請先選定梯次與科目。' : '整卷作答請先選定梯次。');
      return;
    }
    if (pool.length === 0) {
      setSetupMessage('所選梯次或科目沒有題目，請改選其他條件。');
      return;
    }
    const testQuestions =
      orderMode === 'full'
        ? sortByQuestionNumber(pool)
        : shuffleQuestions(pool).slice(0, plannedCount);

    navigate(`/test/${bank}/${mode}`, {
      state: {
        questions: testQuestions,
        timeLimitSec: computeTimeLimitSec(bank, mode, orderMode, testQuestions.length),
        category: effectiveCategory || undefined,
        year: effectiveYear || undefined,
        orderMode,
      },
    });
  };

  const pickerOptions =
    picker === 'year'
      ? [
          ...(orderMode === 'random' ? [{ value: '', label: '不限制' }] : []),
          ...[...availableYears].reverse().map((y) => ({ value: y, label: `${y} 梯次` })),
        ]
      : [
          ...(orderMode === 'random' ? [{ value: '', label: '不限制' }] : []),
          ...subjectOptions.map((s) => ({ value: s.category, label: s.category })),
        ];

  return (
    <div className="test-setup">
      <main className="test-setup-container">
        <button type="button" className="setup-back" onClick={() => navigate('/home')}>
          <ArrowLeft size={18} aria-hidden="true" />
          返回首頁
        </button>

        <PaperSheet
          tab={meta ? { label: meta.shortName, color: subjectColor } : undefined}
          ariaLabel="測驗設定"
        >
          <p className="label-tag" style={{ color: subjectColor }}>
            Exam Setup・領卷設定
          </p>
          <h1 className="page-title setup-title">{bankName}</h1>
          <p className="page-subtitle">
            {meta
              ? `${meta.description}・模考規格 ${meta.examQuestions} 題／${meta.examMinutes} 分鐘・${PASS_SCORE} 分及格・${meta.sourceNote}`
              : `自訂題庫・${PASS_SCORE} 分及格`}
            {(bank === 'primary' || bank === 'ai_primary1' || bank === 'ai_primary2') &&
              '（初級模考以 50 題／75 分鐘計時）'}
          </p>

          {setupMessage && (
            <p className="setup-alert" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              {setupMessage}
            </p>
          )}

          <Perforation label="出題方式" />
          <div role="radiogroup" aria-label="出題方式">
            <RadioRow
              title="整卷作答"
              desc="選定梯次與科目，整份試卷照題號順序作答。"
              checked={orderMode === 'full'}
              onClick={() => setOrderMode('full')}
            />
            <RadioRow
              title="隨機練習"
              desc="在所選範圍內隨機抽題，可指定題數。"
              checked={orderMode === 'random'}
              onClick={() => setOrderMode('random')}
            />
          </div>

          <div className="setup-pickers">
            <button type="button" className="setup-picker-row" onClick={() => setPicker('year')}>
              <span className="setup-picker-label">梯次</span>
              <span className="setup-picker-value mono">
                {selectedYear ? `${selectedYear} 梯次` : orderMode === 'random' ? '不限制' : '請選擇梯次'}
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </button>
            {needsCategory && (
              <button type="button" className="setup-picker-row" onClick={() => setPicker('category')}>
                <span className="setup-picker-label">科目</span>
                <span className="setup-picker-value">
                  {selectedCategory || (orderMode === 'random' ? '不限制' : '請選擇科目')}
                </span>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            )}
            {orderMode === 'random' && (
              <div className="setup-picker-row setup-count-row">
                <label htmlFor="count-input" className="setup-picker-label">
                  題數
                </label>
                <span className="setup-count-wrap">
                  <input
                    id="count-input"
                    className="setup-count-input mono"
                    type="number"
                    min={1}
                    max={Math.max(1, pool.length)}
                    value={randomCount}
                    onChange={(e) => setRandomCount(parseInt(e.target.value, 10) || 1)}
                  />
                  <span className="setup-count-hint mono">範圍內共 {pool.length} 題</span>
                </span>
              </div>
            )}
          </div>

          <p className="setup-summary mono" aria-live="polite">
            本次出題 <strong>{plannedCount}</strong> 題
            {meta && orderMode === 'full' && plannedCount !== meta.examQuestions && pool.length > 0
              ? `（官方規格 ${meta.examQuestions} 題，此梯次現有 ${pool.length} 題）`
              : ''}
            {mode === 'exam' && timeLimitSec !== null
              ? `・倒數 ${Math.round(timeLimitSec / 60)} 分鐘，時間到自動交卷`
              : '・不倒數，作答頁顯示已用時間'}
          </p>

          <Perforation label="測驗模式" />
          <div role="radiogroup" aria-label="測驗模式">
            <RadioRow
              title="模擬考試"
              desc="倒數計時、時間到自動交卷；作答中不顯示對錯，可跳題與修改，交卷後統一結算。適用：考前衝刺、模擬真實考試體感。"
              checked={mode === 'exam'}
              onClick={() => setMode('exam')}
            />
            <RadioRow
              title="即時檢誤"
              desc="不倒數；每題確認後立即顯示對錯與解析，答錯時紅筆圈出正確答案，邊做邊學。適用：觀念建立階段。"
              checked={mode === 'training'}
              onClick={() => setMode('training')}
            />
          </div>

          <div className="setup-footer">
            <Button variant="primary" size="lg" fullWidth onClick={handleStart}>
              開始{mode === 'exam' ? '模擬考試' : '即時檢誤'}（{plannedCount} 題）
              <ArrowRight size={19} aria-hidden="true" />
            </Button>
          </div>
        </PaperSheet>
      </main>

      <BottomSheet
        open={picker !== 'none'}
        title={picker === 'year' ? '選擇梯次' : '選擇科目'}
        onClose={() => setPicker('none')}
      >
        <div className="setup-picker-list" role="listbox" aria-label={picker === 'year' ? '梯次' : '科目'}>
          {pickerOptions.map((option) => {
            const current = picker === 'year' ? selectedYear : selectedCategory;
            const checked = option.value === current;
            return (
              <button
                key={option.value || '__none'}
                type="button"
                role="option"
                aria-selected={checked}
                className={`setup-radio-row ${checked ? 'checked' : ''}`}
                onClick={() => {
                  if (picker === 'year') setSelectedYear(option.value);
                  else setSelectedCategory(option.value);
                  setPicker('none');
                }}
              >
                <span className="setup-radio-bubble" aria-hidden="true">
                  <span className="setup-radio-fill" />
                </span>
                <span className="setup-radio-main">
                  <span className="setup-radio-title">
                    <span className="dk-highlight-sweep">{option.label}</span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </div>
  );
};
