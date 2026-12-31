import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useTestStore } from '@/store/testStore';
import { Button } from '@/components/Button';
import { PaperSheet, Perforation, SectionHead } from '@/components/desk/PaperSheet';
import { SUBJECT_COLOR } from '@/components/desk/subjectColor';
import { BubbleOption, type BubbleState } from '@/components/desk/BubbleOption';
import { AnswerSheetDots, type DotState } from '@/components/desk/AnswerSheetDots';
import { StampBadge } from '@/components/desk/StampBadge';
import { HandNote } from '@/components/desk/DeskDecor';
import { ScoreRuler } from '@/components/desk/ScoreRuler';
import { AttachmentPaper, MarginNote } from '@/components/desk/AttachmentPaper';
import { formatDuration, formatDate } from '@/utils/questionUtils';
import { PASS_SCORE, bankFullName, bankLabel } from '@/data/bankMeta';
import { RichText } from '@/components/RichText';
import { getQuestionGroupKey, isQuestionGroupQuestion } from '@/utils/questionGroupUtils';
import type { UserAnswer } from '@/types';
import './Result.css';

type FilterType = 'all' | 'incorrect';

/** 分數 ticker（規格 §8.5）：600ms 滾動至最終分，reduced motion 直接顯示 */
const useScoreTicker = (target: number) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 600);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return value;
};

export const Result: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { getTestRecord } = useTestStore();
  const recordId = location.state?.recordId;
  const [filter, setFilter] = useState<FilterType>('all');
  const reviewRefs = useRef(new Map<number, HTMLElement>());

  const record = recordId ? getTestRecord(recordId) : undefined;
  const displayScore = useScoreTicker(record?.score ?? 0);

  const orderedAnswers = useMemo(() => {
    if (!record) return [];
    // answers 已依題序補齊（finishTest），仍以 questions 順序對齊保險
    const byId = new Map(record.answers.map((a) => [a.questionId, a]));
    return record.questions
      .map((q) => byId.get(q.id))
      .filter((a): a is UserAnswer => Boolean(a));
  }, [record]);

  if (!recordId || !record) {
    navigate('/home');
    return null;
  }

  const wrongCount = record.totalQuestions - record.correctCount;
  const unansweredCount = orderedAnswers.filter((a) => a.unanswered).length;
  const wrongAnsweredCount = wrongCount - unansweredCount;
  const dotStates: DotState[] = orderedAnswers.map((a) =>
    a.unanswered ? 'unanswered' : a.isCorrect ? 'correct' : 'wrong'
  );
  const subjectColor = SUBJECT_COLOR[record.questionBank] ?? 'var(--subj-security)';
  const gap = PASS_SCORE - record.score;

  const getAnswerStatus = (answer: UserAnswer) => {
    const question = record.questions.find((q) => q.id === answer.questionId);
    if (!question) return null;
    if (answer.unanswered) return { type: 'unanswered', message: '未作答' };
    if (answer.isCorrect) return { type: 'correct', message: '答對' };
    if (question.type === 'multiple') {
      const missing = question.correctAnswers.filter((id) => !answer.selectedOptions.includes(id));
      const extra = answer.selectedOptions.filter((id) => !question.correctAnswers.includes(id));
      if (missing.length > 0 && extra.length > 0) return { type: 'partial', message: '多選且漏選' };
      if (missing.length > 0) return { type: 'partial', message: '漏選' };
      if (extra.length > 0) return { type: 'partial', message: '多選' };
    }
    return { type: 'incorrect', message: '答錯' };
  };

  const jumpToReview = (index: number) => {
    setFilter('all');
    requestAnimationFrame(() => {
      reviewRefs.current.get(index)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const retryWrong = () => {
    const wrongIds = new Set(orderedAnswers.filter((a) => !a.isCorrect).map((a) => a.questionId));
    const wrongQuestions = record.questions.filter((q) => wrongIds.has(q.id));
    if (wrongQuestions.length === 0) return;
    navigate(`/test/${record.questionBank}/training`, {
      state: {
        questions: wrongQuestions,
        timeLimitSec: null,
        category: record.category,
        year: record.year,
        orderMode: 'random',
      },
    });
  };

  const visibleIndexes = orderedAnswers
    .map((answer, index) => ({ answer, index }))
    .filter(({ answer }) => filter === 'all' || !answer.isCorrect);

  return (
    <div className="result-page">
      <main className="result-container">
        <div className="result-topline">
          <div>
            <p className="label-tag">Report Card・批改完成</p>
            <h1 className="page-title">成績單</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/home')}>
            返回首頁
          </Button>
        </div>

        <PaperSheet
          className="result-sheet"
          watermark="模擬考"
          tape="tl"
          tab={{ label: bankLabel(record.questionBank), color: subjectColor }}
        >
          {record.passed && (
            <span className="result-confetti" aria-hidden="true">
              {Array.from({ length: 22 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    left: `${(i * 43) % 100}%`,
                    background: i % 3 === 0 ? 'var(--highlighter)' : i % 3 === 1 ? subjectColor : 'var(--stamp-pass)',
                    animationDelay: `${(i % 7) * 90}ms`,
                  }}
                />
              ))}
            </span>
          )}
          <p className="label-tag" style={{ color: subjectColor }}>
            成績單・{bankFullName(record.questionBank)}
            {record.category ? `・${record.category}` : ''}
            {record.year ? `・${record.year} 梯次` : ''}
            {record.orderMode ? `・${record.orderMode === 'full' ? '整卷模考' : '隨機練習'}` : ''}
            {record.mode === 'training' ? '・即時檢誤' : ''}
          </p>

          <div className="result-score-row">
            <div className="result-score">
              <span className="result-score-number">{displayScore}</span>
              <span className="result-score-unit mono">/ 100 分</span>
            </div>
            <StampBadge
              text={record.passed ? '及格' : '未及格'}
              subText={record.passed ? `門檻 ${PASS_SCORE} 分` : `差 ${gap} 分`}
              tone={record.passed ? 'pass' : 'fail'}
              animate
            />
          </div>

          <ScoreRuler latest={record.score} />
          <p className="result-stats mono">
            答對 {record.correctCount}・答錯 {wrongAnsweredCount}・未答 {unansweredCount}・耗時{' '}
            {formatDuration(record.duration)}
            {record.timedOut ? '・時間到自動交卷' : ''}
          </p>
          <p className="result-meta mono">完成時間 {formatDate(record.completedAt)}</p>
          <HandNote className="result-handnote">
            {record.passed ? '穩住，繼續保持！' : '錯題重刷，再來一次'}
          </HandNote>

          <Perforation label="塗卡成績地圖" />
          <AnswerSheetDots
            states={dotStates}
            groupIndexes={
              new Set(record.questions.map((q, i) => (isQuestionGroupQuestion(q) ? i : -1)).filter((i) => i >= 0))
            }
            groupColor={subjectColor}
            onJump={jumpToReview}
            variant="map"
          />
          <p className="result-map-legend">
            <span className="legend-pass">● 答對</span>
            <span className="legend-wrong">● 答錯</span>
            <span className="legend-empty">○ 未答</span>
            <span>點按跳至該題檢討</span>
          </p>

          <div className="result-actions">
            {wrongCount > 0 ? (
              <Button variant="primary" size="lg" onClick={retryWrong}>
                <RotateCcw size={19} aria-hidden="true" />
                重刷錯題（{wrongCount} 題）
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={() => navigate('/home')}>
                全對，收卷回首頁
                <ArrowRight size={19} aria-hidden="true" />
              </Button>
            )}
            <div className="result-actions-sub">
              <button type="button" onClick={() => navigate('/home')}>回首頁</button>
              <button type="button" onClick={() => navigate('/records')}>看紀錄</button>
            </div>
          </div>
        </PaperSheet>

        <PaperSheet className="result-review" ariaLabel="逐題檢討">
          <SectionHead
            title="逐題檢討"
            color={subjectColor}
            right={
              <div className="result-tabs" role="tablist" aria-label="檢討篩選">
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'all'}
                  className={filter === 'all' ? 'active' : ''}
                  onClick={() => setFilter('all')}
                >
                  全部 {orderedAnswers.length}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={filter === 'incorrect'}
                  className={filter === 'incorrect' ? 'active' : ''}
                  onClick={() => setFilter('incorrect')}
                >
                  只看錯題 {wrongCount}
                </button>
              </div>
            }
          />

          {visibleIndexes.length === 0 ? (
            <p className="result-review-empty">沒有錯題，這一卷全對。</p>
          ) : (
            visibleIndexes.map(({ answer, index }) => {
              const question = record.questions[index];
              if (!question) return null;
              const status = getAnswerStatus(answer);
              const inGroup = isQuestionGroupQuestion(question);
              return (
                <article
                  key={answer.questionId}
                  className="result-answer"
                  ref={(el) => {
                    if (el) reviewRefs.current.set(index, el);
                  }}
                >
                  <span
                    className={`result-answer-mark ${answer.isCorrect ? 'pass' : 'fail'}`}
                    aria-hidden="true"
                  >
                    {answer.isCorrect ? '○' : '╲'}
                  </span>
                  <p className="test-meta label-tag">
                    第 {index + 1} 題{question.type === 'multiple' ? '・複選題' : '・單選題'}
                    {status ? `・${status.message}` : ''}
                  </p>
                  {inGroup && (
                    <AttachmentPaper
                      groupKey={getQuestionGroupKey(question)}
                      rangeLabel="題組附件"
                      subjectColor={subjectColor}
                    />
                  )}
                  <h3 className="result-answer-question">
                    <RichText text={question.question} />
                  </h3>
                  <div>
                    {question.options.map((option) => {
                      const isSelected = answer.selectedOptions.includes(option.id);
                      const isCorrectOption = question.correctAnswers.includes(option.id);
                      const state: BubbleState = isCorrectOption
                        ? isSelected
                          ? 'correct'
                          : 'revealed-correct'
                        : isSelected
                          ? 'wrong'
                          : 'idle';
                      return (
                        <BubbleOption
                          key={option.id}
                          optionId={option.id}
                          text={option.text}
                          state={state}
                          type={question.type}
                          readOnly
                        />
                      );
                    })}
                  </div>
                  {question.explanation && (
                    <MarginNote title="解析" tone="ink">
                      <RichText text={question.explanation} />
                    </MarginNote>
                  )}
                </article>
              );
            })
          )}
        </PaperSheet>
      </main>
    </div>
  );
};
