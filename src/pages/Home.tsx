import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  Clock,
  GraduationCap,
  Monitor,
  Moon,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useBankStore } from '@/store/bankStore';
import { useQuestionStore } from '@/store/questionStore';
import { useTestStore } from '@/store/testStore';
import { useThemeStore } from '@/store/themeStore';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ExamCard } from '@/components/ExamCard';
import { BuildSyncButton } from '@/components/BuildSyncButton';
import { QuestionBankSelector } from '@/components/QuestionBankSelector';
import { ImportExportPanel } from '@/components/ImportExportPanel';
import { BANK_META, EXAM_SESSIONS, PASS_SCORE, type ExamSession } from '@/data/bankMeta';
import type { QuestionBank, TestRecord } from '@/types';
import { formatDate } from '@/utils/questionUtils';
import './Home.css';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useUserStore();
  const { getBankById } = useBankStore();
  const questionBanks = useQuestionStore((s) => s.questionBanks);
  const testRecords = useTestStore((s) => s.testRecords);
  const [selectedBankId, setSelectedBankId] = useState<string>('intermediate');
  const [noQuestionsMessage, setNoQuestionsMessage] = useState('');
  const { mode: themeMode, cycleTheme } = useThemeStore();

  const latestByBank = useMemo(() => {
    const map = new Map<string, TestRecord>();
    if (!currentUser) return map;
    for (const record of testRecords) {
      if (record.userId !== currentUser.id) continue;
      const prev = map.get(record.questionBank);
      if (!prev || new Date(record.completedAt) > new Date(prev.completedAt)) {
        map.set(record.questionBank, record);
      }
    }
    return map;
  }, [testRecords, currentUser]);

  if (!currentUser) {
    navigate('/');
    return null;
  }

  const startBank = (bank: QuestionBank | string, category?: string) => {
    const questions = questionBanks[bank] ?? [];
    if (questions.length === 0) {
      setNoQuestionsMessage('此題庫尚無題目，請先匯入題目後再開始測驗。');
      return;
    }
    setNoQuestionsMessage('');
    navigate(`/test-setup/${bank}`, { state: category ? { category } : undefined });
  };

  const handleStartSelected = () => {
    const bank = getBankById(selectedBankId);
    if (!bank) return;
    startBank(bank.value);
  };

  const selectedBank = getBankById(selectedBankId);
  const bankValue = selectedBank?.value || selectedBankId;
  const primaryMeta = BANK_META.primary;
  const primaryLatest = latestByBank.get('primary') ?? null;

  const renderExamCard = (session: ExamSession) => {
    const questions = questionBanks[session.bank] ?? [];
    const subjectCount = session.category
      ? questions.filter((q) => q.category === session.category).length
      : undefined;
    return (
      <ExamCard
        key={session.id}
        session={session}
        questionCount={questions.length}
        subjectCount={subjectCount}
        latestRecord={latestByBank.get(session.bank) ?? null}
        onStart={() => startBank(session.bank, session.category)}
      />
    );
  };

  return (
    <div className="home">
      <div className="home-header">
        <div className="user-info">
          <User size={24} aria-hidden="true" />
          <span>{currentUser.name}</span>
        </div>
        <div className="home-header-actions">
          <BuildSyncButton />
          <button
            type="button"
            className="theme-toggle"
            onClick={() => cycleTheme()}
            title={themeMode === 'system' ? '跟隨系統' : themeMode === 'light' ? '明亮' : '黑暗'}
            aria-label="切換背景風格"
          >
            {themeMode === 'system' && <Monitor size={20} />}
            {themeMode === 'light' && <Sun size={20} />}
            {themeMode === 'dark' && <Moon size={20} />}
          </button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            切換使用者
          </Button>
        </div>
      </div>

      <motion.main
        className="home-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="page-title">iPAS 題庫練習</h1>
        <p className="page-subtitle">
          2027-04-24 三場考試：資安中級規劃實務、AI 科目 1、AI 科目 3。及格門檻 {PASS_SCORE} 分。
        </p>

        {noQuestionsMessage && (
          <div className="home-inline-alert" role="alert">
            <AlertTriangle size={20} aria-hidden="true" />
            <span>{noQuestionsMessage}</span>
          </div>
        )}

        <section aria-label="目標考試">
          <div className="exam-card-grid">{EXAM_SESSIONS.map(renderExamCard)}</div>
        </section>

        <section className="home-primary-entry" aria-label="資安初級">
          <Card className="primary-entry-card">
            <div className="primary-entry-icon">
              <ShieldCheck size={28} aria-hidden="true" />
            </div>
            <div className="primary-entry-text">
              <h2>{primaryMeta.name}</h2>
              <p>
                {primaryMeta.description}・題庫共 {(questionBanks.primary ?? []).length} 題・模考{' '}
                {primaryMeta.examQuestions} 題／{primaryMeta.examMinutes} 分鐘
              </p>
              <p className="primary-entry-latest">
                {primaryLatest
                  ? `最近一次 ${primaryLatest.score} 分（${primaryLatest.passed ? '及格' : '不及格'}）・${formatDate(primaryLatest.completedAt)}`
                  : '尚未測驗'}
              </p>
            </div>
            <Button variant="primary" size="lg" onClick={() => startBank('primary')}>
              <GraduationCap size={20} aria-hidden="true" />
              開始練習
            </Button>
          </Card>
        </section>

        <div className="quick-actions">
          <Card className="action-card" onClick={() => navigate('/reading')}>
            <BookOpen size={32} aria-hidden="true" />
            <h3>閱讀模式</h3>
            <p>瀏覽四個題庫的題目、解析與收藏</p>
          </Card>
          <Card className="action-card" onClick={() => navigate('/records')}>
            <Clock size={32} aria-hidden="true" />
            <h3>測試紀錄</h3>
            <p>查看歷史成績與錯題（{PASS_SCORE} 分及格）</p>
          </Card>
        </div>

        <section className="mode-selection" aria-label="題庫管理">
          <Card className="mode-card">
            <h2 className="mode-title">題庫管理</h2>
            <p className="mode-hint">
              選擇題庫開始測驗，或在下方匯入／匯出題目。自訂題庫也可在此新增。
            </p>
            <QuestionBankSelector
              value={selectedBankId}
              onChange={(id) => {
                setSelectedBankId(id);
                setNoQuestionsMessage('');
              }}
              onStartTest={handleStartSelected}
            />
          </Card>
        </section>

        <ImportExportPanel selectedBank={bankValue} />
      </motion.main>
    </div>
  );
};
