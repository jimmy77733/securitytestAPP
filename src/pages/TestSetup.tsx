import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ClipboardList, Shuffle, Timer, Zap } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useQuestionStore, shuffleQuestions } from '@/store/questionStore';
import { useBankStore } from '@/store/bankStore';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { BANK_META, PASS_SCORE, computeTimeLimitSec, isQuestionBank } from '@/data/bankMeta';
import { sortByQuestionNumber } from '@/utils/questionUtils';
import type { OrderMode, TestMode } from '@/types';
import './TestSetup.css';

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

  if (!currentUser || !bank) {
    navigate('/home');
    return null;
  }

  const bankOption = getBanks().find((b) => b.value === bank);
  const bankName = meta ? meta.name : bankOption?.name || bank;
  const needsCategory = Boolean(meta?.subjects);
  const effectiveCategory = needsCategory ? selectedCategory : '';
  const effectiveYear = selectedYear;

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
      setSetupMessage(
        needsCategory
          ? '整卷作答請先選定梯次與科目。'
          : '整卷作答請先選定梯次。'
      );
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

  return (
    <div className="test-setup">
      <motion.main
        className="test-setup-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Button variant="ghost" size="sm" onClick={() => navigate('/home')}>
          <ArrowLeft size={18} aria-hidden="true" />
          返回首頁
        </Button>
        <h1 className="page-title">{bankName}</h1>
        <p className="page-subtitle">
          {meta
            ? `${meta.description}・模考規格 ${meta.examQuestions} 題／${meta.examMinutes} 分鐘・${PASS_SCORE} 分及格・${meta.sourceNote}`
            : `自訂題庫・${PASS_SCORE} 分及格`}
          {bank === 'primary' && '（初級模考以 50 題／75 分鐘計時）'}
        </p>

        {setupMessage && (
          <div className="test-setup-inline-alert" role="alert">
            <AlertTriangle size={20} aria-hidden="true" />
            <span>{setupMessage}</span>
          </div>
        )}

        <Card className="setup-card">
          <h2 className="setup-section-title">出題方式</h2>
          <div className="segmented" role="radiogroup" aria-label="出題方式">
            <button
              type="button"
              role="radio"
              aria-checked={orderMode === 'full'}
              className={`segmented-item ${orderMode === 'full' ? 'active' : ''}`}
              onClick={() => setOrderMode('full')}
            >
              <ClipboardList size={18} aria-hidden="true" />
              整卷作答
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={orderMode === 'random'}
              className={`segmented-item ${orderMode === 'random' ? 'active' : ''}`}
              onClick={() => setOrderMode('random')}
            >
              <Shuffle size={18} aria-hidden="true" />
              隨機練習
            </button>
          </div>
          <p className="setup-hint">
            {orderMode === 'full'
              ? '選定梯次與科目，整份試卷照題號順序作答。'
              : '在所選範圍內隨機抽題，可指定題數。'}
          </p>

          <div className="test-setup-filters">
            <div className="filter-group">
              <label htmlFor="year-select" className="filter-label">
                梯次
              </label>
              <select
                id="year-select"
                className="filter-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {orderMode === 'random' && <option value="">不限制</option>}
                {orderMode === 'full' && <option value="">請選擇梯次</option>}
                {[...availableYears].reverse().map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {needsCategory && (
              <div className="filter-group">
                <label htmlFor="category-select" className="filter-label">
                  科目
                </label>
                <select
                  id="category-select"
                  className="filter-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {orderMode === 'random' && <option value="">不限制</option>}
                  {orderMode === 'full' && <option value="">請選擇科目</option>}
                  {subjectOptions.map((s) => (
                    <option key={s.category} value={s.category}>
                      {s.category}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {orderMode === 'random' && (
              <div className="filter-group">
                <label htmlFor="count-input" className="filter-label">
                  題數
                </label>
                <input
                  id="count-input"
                  className="filter-select count-input"
                  type="number"
                  min={1}
                  max={Math.max(1, pool.length)}
                  value={randomCount}
                  onChange={(e) => setRandomCount(parseInt(e.target.value, 10) || 1)}
                />
                <span className="filter-hint">範圍內共 {pool.length} 題</span>
              </div>
            )}
          </div>

          <p className="setup-summary" aria-live="polite">
            本次出題 <strong>{plannedCount}</strong> 題
            {meta && orderMode === 'full' && plannedCount !== meta.examQuestions && pool.length > 0
              ? `（官方規格 ${meta.examQuestions} 題，此梯次現有 ${pool.length} 題）`
              : ''}
            {mode === 'exam' && timeLimitSec !== null
              ? `・倒數 ${Math.round(timeLimitSec / 60)} 分鐘，時間到自動交卷`
              : '・不倒數，作答頁顯示已用時間'}
          </p>
        </Card>

        <div className="mode-cards" role="radiogroup" aria-label="測驗模式">
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'exam'}
            className={`mode-option-card ${mode === 'exam' ? 'active' : ''}`}
            onClick={() => setMode('exam')}
          >
            <span className="mode-icon">
              <Timer size={30} aria-hidden="true" />
            </span>
            <span className="mode-option-title">模擬考試</span>
            <span className="mode-description">
              倒數計時、時間到自動交卷；作答中不顯示對錯，可跳題與修改，交卷後統一結算。
            </span>
            <span className="mode-suitable">適用：考前衝刺、模擬真實考試體感</span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={mode === 'training'}
            className={`mode-option-card ${mode === 'training' ? 'active' : ''}`}
            onClick={() => setMode('training')}
          >
            <span className="mode-icon mode-icon-training">
              <Zap size={30} aria-hidden="true" />
            </span>
            <span className="mode-option-title">即時檢誤</span>
            <span className="mode-description">
              不倒數；每題確認後立即顯示對錯與解析，答錯時高亮正確答案，邊做邊學。
            </span>
            <span className="mode-suitable">適用：觀念建立階段</span>
          </button>
        </div>

        <div className="test-setup-footer">
          <Button variant="primary" size="lg" fullWidth onClick={handleStart}>
            開始{mode === 'exam' ? '模擬考試' : '即時檢誤'}（{plannedCount} 題）
          </Button>
        </div>
      </motion.main>
    </div>
  );
};

