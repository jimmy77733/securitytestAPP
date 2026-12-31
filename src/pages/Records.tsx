import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Trash2 } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useTestStore } from '@/store/testStore';
import { Button } from '@/components/Button';
import { PaperSheet, SectionHead } from '@/components/desk/PaperSheet';
import { SUBJECT_COLOR } from '@/components/desk/subjectColor';
import { ScoreRuler } from '@/components/desk/ScoreRuler';
import { StampBadge } from '@/components/desk/StampBadge';
import { formatDate, formatDuration } from '@/utils/questionUtils';
import { PASS_SCORE, bankLabel } from '@/data/bankMeta';
import './Records.css';

export const Records: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useUserStore();
  const { getTestRecords, removeTestRecord } = useTestStore();

  if (!currentUser) {
    navigate('/');
    return null;
  }

  const records = getTestRecords(currentUser.id).sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  const handleDeleteRecord = (recordId: string) => {
    if (!window.confirm('確定要刪除此筆測試紀錄嗎？')) return;
    removeTestRecord(recordId);
  };

  return (
    <div className="records-page">
      <main className="records-container">
        <div className="records-topline">
          <div>
            <p className="label-tag">Report Cards・歷次成績單</p>
            <h1 className="page-title">測試紀錄</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/home')}>
            返回首頁
          </Button>
        </div>

        <PaperSheet ariaLabel="測試紀錄清單">
          <SectionHead title={`共 ${records.length} 卷・${PASS_SCORE} 分及格`} />
          {records.length === 0 ? (
            <div className="records-empty">
              <p>尚無測試紀錄 — 先做一卷，成績單會釘在這裡。</p>
              <Button variant="primary" size="lg" onClick={() => navigate('/home')}>
                開始測驗
                <ArrowRight size={19} aria-hidden="true" />
              </Button>
            </div>
          ) : (
            records.map((record) => {
              const color = SUBJECT_COLOR[record.questionBank] ?? 'var(--subj-basic)';
              return (
                <article key={record.id} className="record-row">
                  <span className="record-margin-score" style={{ color }}>
                    {record.score}
                  </span>
                  <div className="record-main">
                    <h3 className="record-title">
                      <span className="record-tab" style={{ background: color }}>
                        {bankLabel(record.questionBank)}
                      </span>
                      {record.category ? `${record.category}・` : ''}
                      {record.mode === 'exam' ? '模擬考試' : '即時檢誤'}
                      {record.orderMode ? `・${record.orderMode === 'full' ? '整卷' : '隨機'}` : ''}
                      {record.year ? `・${record.year} 梯次` : ''}
                    </h3>
                    <p className="record-meta mono">
                      {formatDate(record.completedAt)}・答對 {record.correctCount}/{record.totalQuestions}・耗時{' '}
                      {formatDuration(record.duration)}
                      {record.timedOut ? '・時間到自動交卷' : ''}
                    </p>
                    <ScoreRuler latest={record.score} compact />
                  </div>
                  <div className="record-side">
                    <StampBadge
                      text={record.passed ? '及格' : '未及格'}
                      tone={record.passed ? 'pass' : 'fail'}
                      size="sm"
                    />
                    <div className="record-actions">
                      <button
                        type="button"
                        className="record-view"
                        onClick={() => navigate('/result', { state: { recordId: record.id } })}
                      >
                        查看檢討
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="record-delete"
                        onClick={() => handleDeleteRecord(record.id)}
                        aria-label="刪除此紀錄"
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </PaperSheet>
      </main>
    </div>
  );
};
