import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, User } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useBankStore } from '@/store/bankStore';
import { useQuestionStore } from '@/store/questionStore';
import { useTestStore } from '@/store/testStore';
import { Button } from '@/components/Button';
import { BuildSyncButton } from '@/components/BuildSyncButton';
import { QuestionBankSelector } from '@/components/QuestionBankSelector';
import { ImportExportPanel } from '@/components/ImportExportPanel';
import { PaperSheet, Perforation, SectionHead } from '@/components/desk/PaperSheet';
import { SUBJECT_COLOR } from '@/components/desk/subjectColor';
import { CountdownCalendar } from '@/components/desk/CountdownCalendar';
import { ExamSheet } from '@/components/desk/ExamSheet';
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

  const { latestByBank, historyByBank } = useMemo(() => {
    const latest = new Map<string, TestRecord>();
    const history = new Map<string, number[]>();
    if (!currentUser) return { latestByBank: latest, historyByBank: history };
    const mine = testRecords
      .filter((r) => r.userId === currentUser.id)
      .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());
    for (const record of mine) {
      latest.set(record.questionBank, record);
      const list = history.get(record.questionBank) ?? [];
      list.push(record.score);
      history.set(record.questionBank, list);
    }
    return { latestByBank: latest, historyByBank: history };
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
  // 附件清單的非目標場次題庫入口：資安初級與 AI 初級兩科
  const attachBanks: QuestionBank[] = ['primary', 'ai_primary1', 'ai_primary2'];

  // 今日建議：優先尚未測驗的場次，否則最近分數最低者（主結論＋一個主行動）
  const suggested: ExamSession =
    EXAM_SESSIONS.find((s) => !latestByBank.has(s.bank)) ??
    [...EXAM_SESSIONS].sort(
      (a, b) => (latestByBank.get(a.bank)?.score ?? 0) - (latestByBank.get(b.bank)?.score ?? 0)
    )[0];

  const renderExamSheet = (session: ExamSession) => {
    const questions = questionBanks[session.bank] ?? [];
    const subjectCount = session.category
      ? questions.filter((q) => q.category === session.category).length
      : undefined;
    return (
      <ExamSheet
        key={session.id}
        session={session}
        questionCount={questions.length}
        subjectCount={subjectCount}
        latestRecord={latestByBank.get(session.bank) ?? null}
        historyScores={historyByBank.get(session.bank) ?? []}
        onStart={() => startBank(session.bank, session.category)}
      />
    );
  };

  return (
    <div className="home">
      <main className="home-container">
        <div className="home-topline">
          <div>
            <p className="label-tag">IPAS Mock Exam・答題卡工作桌</p>
            <h1 className="page-title">塗卡練習室</h1>
          </div>
          <div className="home-user-actions">
            <span className="home-user-chip">
              <User size={16} aria-hidden="true" />
              {currentUser.name}
            </span>
            <BuildSyncButton />
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              切換使用者
            </Button>
          </div>
        </div>

        <PaperSheet className="home-cover" ariaLabel="考試倒數與今日建議">
          <CountdownCalendar examDate={EXAM_SESSIONS[0].dateTime} caption="天後・2027-04-24 三場連考" />
          <Perforation label="今日建議" />
          <div className="home-suggestion">
            <p>
              今日建議：<strong>{suggested.title}整卷模考</strong>
              <span className="home-suggestion-meta">
                {latestByBank.has(suggested.bank)
                  ? `最近一次 ${latestByBank.get(suggested.bank)?.score} 分，及格門檻 ${PASS_SCORE} 分`
                  : `尚未測驗，先做一卷摸底（及格門檻 ${PASS_SCORE} 分）`}
              </span>
            </p>
            <Button variant="primary" size="lg" onClick={() => startBank(suggested.bank, suggested.category)}>
              開始
              <ArrowRight size={19} aria-hidden="true" />
            </Button>
          </div>
          {noQuestionsMessage && (
            <p className="home-inline-alert" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              {noQuestionsMessage}
            </p>
          )}
        </PaperSheet>

        <section aria-label="目標考試" className="home-exams">
          {EXAM_SESSIONS.map(renderExamSheet)}
        </section>

        <PaperSheet className="home-attachments" ariaLabel="附件清單">
          <SectionHead title="附件清單" />
          <button type="button" className="home-attach-row" onClick={() => navigate('/reading')}>
            <span className="home-attach-main">
              <span className="home-attach-name">閱讀模式</span>
              <span className="home-attach-desc">瀏覽六個題庫的題目、解析與收藏，正解以螢光劃記標示</span>
            </span>
            <ArrowRight size={19} aria-hidden="true" />
          </button>
          <button type="button" className="home-attach-row" onClick={() => navigate('/records')}>
            <span className="home-attach-main">
              <span className="home-attach-name">測試紀錄</span>
              <span className="home-attach-desc">歷史成績單與錯題檢討（{PASS_SCORE} 分及格）</span>
            </span>
            <ArrowRight size={19} aria-hidden="true" />
          </button>
          {attachBanks.map((bank) => {
            const meta = BANK_META[bank];
            const latest = latestByBank.get(bank) ?? null;
            return (
              <button
                key={bank}
                type="button"
                className="home-attach-row"
                onClick={() => startBank(bank)}
              >
                <span className="home-attach-main">
                  <span className="home-attach-name">
                    <span
                      className="home-attach-tab"
                      style={{ background: SUBJECT_COLOR[bank] }}
                    >
                      {meta.shortName}
                    </span>
                    {meta.name}
                  </span>
                  <span className="home-attach-desc mono">
                    {meta.description}・題庫共 {(questionBanks[bank] ?? []).length} 題・模考{' '}
                    {meta.examQuestions} 題／{meta.examMinutes} 分鐘・
                    {latest
                      ? `最近一次 ${latest.score} 分（${latest.passed ? '及格' : '未及格'}）・${formatDate(latest.completedAt)}`
                      : '尚未測驗'}
                  </span>
                </span>
                <ArrowRight size={19} aria-hidden="true" />
              </button>
            );
          })}
        </PaperSheet>

        <PaperSheet className="home-manage" ariaLabel="題庫管理">
          <SectionHead title="題庫管理" />
          <p className="home-manage-hint">選擇題庫開始測驗，或在下方匯入／匯出題目。自訂題庫也可在此新增。</p>
          <QuestionBankSelector
            value={selectedBankId}
            onChange={(id) => {
              setSelectedBankId(id);
              setNoQuestionsMessage('');
            }}
            onStartTest={handleStartSelected}
          />
        </PaperSheet>

        <ImportExportPanel selectedBank={bankValue} />
      </main>
    </div>
  );
};
