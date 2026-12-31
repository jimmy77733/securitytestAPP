import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ExamSession } from '@/data/bankMeta';
import { BANK_META } from '@/data/bankMeta';
import type { TestRecord } from '@/types';
import { formatDate } from '@/utils/questionUtils';
import { PaperSheet } from './PaperSheet';
import { SUBJECT_COLOR } from './subjectColor';
import { ScoreRuler } from './ScoreRuler';
import './desk.css';

interface ExamSheetProps {
  session: ExamSession;
  questionCount: number;
  subjectCount?: number;
  latestRecord: TestRecord | null;
  historyScores: number[];
  onStart: () => void;
}

/**
 * 首頁試卷封面（規格 §8.1）：疊放試卷紙面＋右緣科目索引標籤，
 * 只寫場次時間與模考規格（倒數只在頁首出現一次），最近成績用及格線刻度尺。
 */
export const ExamSheet: React.FC<ExamSheetProps> = ({
  session,
  questionCount,
  subjectCount,
  latestRecord,
  historyScores,
  onStart,
}) => {
  const meta = BANK_META[session.bank];
  const color = SUBJECT_COLOR[session.bank];
  const timeOnly = session.timeLabel.split(' ')[1] ?? session.timeLabel;

  return (
    <PaperSheet
      className="dk-exam-sheet"
      watermark={meta.shortName}
      tape="tr"
      tab={{ label: meta.shortName, color }}
      onClick={onStart}
      ariaLabel={session.title}
    >
      <p className="label-tag" style={{ color }}>
        {session.timeLabel.split(' ')[0]}・{timeOnly} 場次
      </p>
      <h2 className="dk-exam-sheet-title">{session.title}</h2>
      <p className="dk-exam-sheet-meta mono">
        模考 {meta.examQuestions} 題／{meta.examMinutes} 分鐘・
        {session.category && subjectCount !== undefined
          ? `${session.category} ${subjectCount} 題（${meta.shortName}共 ${questionCount} 題）`
          : `題庫共 ${questionCount} 題`}
      </p>
      <ScoreRuler latest={latestRecord?.score ?? null} history={historyScores} />
      <div className="dk-exam-sheet-foot">
        <span className="dk-exam-sheet-latest">
          {latestRecord
            ? `最近一次 ${latestRecord.score} 分（${latestRecord.passed ? '及格' : '未及格'}）・${formatDate(latestRecord.completedAt)}`
            : '尚未測驗 — 先做一卷暖身'}
        </span>
        <button
          type="button"
          className="dk-exam-sheet-start"
          onClick={(e) => {
            e.stopPropagation();
            onStart();
          }}
        >
          開始模考
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </PaperSheet>
  );
};
