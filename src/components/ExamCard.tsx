import React from 'react';
import { CalendarClock, ChevronRight, Layers, Trophy } from 'lucide-react';
import type { ExamSession } from '@/data/bankMeta';
import { BANK_META, PASS_SCORE, daysUntilExam } from '@/data/bankMeta';
import type { TestRecord } from '@/types';
import { formatDate } from '@/utils/questionUtils';
import './ExamCard.css';

interface ExamCardProps {
  session: ExamSession;
  /** 該題庫總題數 */
  questionCount: number;
  /** 若有預選科目，該科目題數 */
  subjectCount?: number;
  /** 該題庫最近一次紀錄（無則 null） */
  latestRecord: TestRecord | null;
  onStart: () => void;
}

export const ExamCard: React.FC<ExamCardProps> = ({
  session,
  questionCount,
  subjectCount,
  latestRecord,
  onStart,
}) => {
  const meta = BANK_META[session.bank];
  const days = daysUntilExam(session.dateTime);
  const countdown =
    days > 0 ? `倒數 ${days} 天` : days === 0 ? '就是今天' : `已過 ${Math.abs(days)} 天`;

  return (
    <button type="button" className="exam-card" onClick={onStart}>
      <span className="exam-card-top">
        <span className="exam-card-countdown">{countdown}</span>
        <ChevronRight size={20} aria-hidden="true" />
      </span>
      <span className="exam-card-title">{session.title}</span>
      <span className="exam-card-meta">
        <CalendarClock size={16} aria-hidden="true" />
        {session.timeLabel}・模考 {meta.examQuestions} 題／{meta.examMinutes} 分鐘
      </span>
      <span className="exam-card-meta">
        <Layers size={16} aria-hidden="true" />
        {session.category && subjectCount !== undefined
          ? `${session.category} ${subjectCount} 題（${meta.shortName}共 ${questionCount} 題）`
          : `題庫共 ${questionCount} 題`}
      </span>
      <span className="exam-card-meta">
        <Trophy size={16} aria-hidden="true" />
        {latestRecord
          ? `最近一次 ${latestRecord.score} 分（${latestRecord.passed ? '及格' : '不及格'}，${PASS_SCORE} 分及格）・${formatDate(latestRecord.completedAt)}`
          : '尚未測驗'}
      </span>
    </button>
  );
};
