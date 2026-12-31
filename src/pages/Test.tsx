import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flag, Heart } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useTestStore } from '@/store/testStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useImportedImagesStore } from '@/store/importedImagesStore';
import { Button } from '@/components/Button';
import { QuestionImageModal } from '@/components/QuestionImageModal';
import { PaperSheet } from '@/components/desk/PaperSheet';
import { SUBJECT_COLOR } from '@/components/desk/subjectColor';
import { BubbleOption, type BubbleState } from '@/components/desk/BubbleOption';
import { AnswerSheetDots, type DotState } from '@/components/desk/AnswerSheetDots';
import { ExamTopBar } from '@/components/desk/ExamTopBar';
import { ExamActionBar } from '@/components/desk/FloatingDock';
import { BottomSheet } from '@/components/desk/BottomSheet';
import { AttachmentPaper, MarginNote } from '@/components/desk/AttachmentPaper';
import { RichText } from '@/components/RichText';
import { bankLabel } from '@/data/bankMeta';
import { checkAnswer } from '@/utils/questionUtils';
import { getQuestionIdsWithImagesSync } from '@/utils/questionImages';
import { getQuestionGroupKey, isQuestionGroupQuestion } from '@/utils/questionGroupUtils';
import type { OrderMode, Question, QuestionBank, TestMode } from '@/types';
import './Test.css';

interface TestLocationState {
  questions?: Question[];
  timeLimitSec?: number | null;
  category?: string;
  year?: string;
  orderMode?: OrderMode;
}

const QuestionInlineImage: React.FC<{ questionId: string; onEnlarge: () => void }> = ({
  questionId,
  onEnlarge,
}) => {
  const url = useImportedImagesStore((s) => s.getUrl(questionId));
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className="test-question-figure">
      <button type="button" className="test-question-image-btn" onClick={onEnlarge} aria-label="放大題目圖片">
        <img src={url} alt="題目圖片" onError={() => setFailed(true)} />
      </button>
      <figcaption className="mono">題目圖片・點按放大</figcaption>
    </figure>
  );
};

export const Test: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bank, mode } = useParams<{ bank: string; mode: TestMode }>();
  const { currentUser } = useUserStore();
  const { currentTest, startTest, submitAnswer, goToQuestion, finishTest } = useTestStore();
  const { isFavorite, addFavorite, removeFavorite } = useFavoriteStore();

  const state = (location.state ?? {}) as TestLocationState;
  const questions = useMemo(() => state.questions ?? [], [state.questions]);
  const isTrainingMode = mode === 'training';
  const isExamMode = mode === 'exam';

  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [direction, setDirection] = useState(1);
  const [sheet, setSheet] = useState<'none' | 'submit' | 'leave' | 'dots'>('none');
  const finishedRef = useRef(false);
  const initializedKeyRef = useRef<string>('');

  const questionIdsWithImages = useMemo(
    () => getQuestionIdsWithImagesSync(questions),
    [questions]
  );

  // 初始化／續作：同一份題目（同題庫、同模式、同題目清單）不重啟，避免計時歸零
  useEffect(() => {
    if (!currentUser || !bank || !mode || questions.length === 0) {
      navigate('/home');
      return;
    }
    const key = `${bank}|${mode}|${questions.map((q) => q.id).join(',')}`;
    if (initializedKeyRef.current === key) return;
    const existing = useTestStore.getState().currentTest;
    const isSameTest =
      existing &&
      existing.questionBank === bank &&
      existing.mode === mode &&
      existing.questions.length === questions.length &&
      existing.questions.every((q, i) => q.id === questions[i].id);
    if (!isSameTest) {
      startTest(mode, bank as QuestionBank, questions, {
        timeLimitSec: state.timeLimitSec ?? null,
        category: state.category,
        year: state.year,
        orderMode: state.orderMode,
      });
    }
    initializedKeyRef.current = key;
    // state.* 為導航當下快照，只在初始化時使用
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, bank, mode, questions, navigate, startTest]);

  const currentIndex = currentTest?.currentQuestionIndex ?? 0;
  const currentQuestion = questions[currentIndex];

  // 切題時還原該題已存的答案與回饋狀態
  useEffect(() => {
    if (!currentQuestion) return;
    const existing = useTestStore
      .getState()
      .currentTest?.answers.find((a) => a.questionId === currentQuestion.id);
    if (existing && existing.selectedOptions.length > 0) {
      setSelectedOptions(existing.selectedOptions);
      setHasAnswered(true);
      if (isTrainingMode) {
        setIsCorrect(existing.isCorrect);
        setShowFeedback(true);
      } else {
        setShowFeedback(false);
      }
    } else {
      setSelectedOptions([]);
      setHasAnswered(false);
      setShowFeedback(false);
      setIsCorrect(false);
    }
  }, [currentIndex, currentQuestion, isTrainingMode]);

  // 計時器 tick
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const elapsedSec = currentTest
    ? Math.max(0, Math.floor((now - currentTest.startTime) / 1000))
    : 0;
  const timeLimitSec = currentTest?.timeLimitSec ?? null;
  const remainingSec = timeLimitSec !== null ? timeLimitSec - elapsedSec : null;

  const saveCurrentAnswer = useCallback(() => {
    if (!currentQuestion) return;
    submitAnswer(
      currentQuestion.id,
      selectedOptions,
      selectedOptions.length > 0 ? checkAnswer(currentQuestion, selectedOptions) : false
    );
  }, [currentQuestion, selectedOptions, submitAnswer]);

  const doFinish = useCallback(
    (timedOut: boolean) => {
      if (finishedRef.current || !currentUser) return;
      finishedRef.current = true;
      if (isExamMode) saveCurrentAnswer();
      const record = finishTest(currentUser.id, undefined, timedOut);
      if (record) {
        navigate('/result', { state: { recordId: record.id } });
      } else {
        finishedRef.current = false;
      }
    },
    [currentUser, isExamMode, saveCurrentAnswer, finishTest, navigate]
  );

  // 時間到自動交卷
  useEffect(() => {
    if (remainingSec !== null && remainingSec <= 0 && currentTest) {
      doFinish(true);
    }
  }, [remainingSec, currentTest, doFinish]);

  const answeredIndexes = useMemo(() => {
    const set = new Set<number>();
    currentTest?.answers.forEach((a) => {
      if (a.selectedOptions.length === 0) return;
      const idx = questions.findIndex((q) => q.id === a.questionId);
      if (idx >= 0) set.add(idx);
    });
    return set;
  }, [currentTest, questions]);

  const handleOptionClick = useCallback(
    (optionId: string) => {
      if (!currentQuestion) return;
      if (isTrainingMode && hasAnswered) return; // 即時檢誤確認後鎖定
      setSelectedOptions((prev) =>
        currentQuestion.type === 'single'
          ? [optionId]
          : prev.includes(optionId)
            ? prev.filter((id) => id !== optionId)
            : [...prev, optionId]
      );
    },
    [currentQuestion, isTrainingMode, hasAnswered]
  );

  const jumpTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= questions.length || index === currentIndex) return;
      setDirection(index > currentIndex ? 1 : -1);
      if (isExamMode) saveCurrentAnswer();
      goToQuestion(index);
      window.scrollTo({ top: 0 });
    },
    [questions.length, currentIndex, isExamMode, saveCurrentAnswer, goToQuestion]
  );

  const handleConfirmAnswer = useCallback(() => {
    if (!currentQuestion || selectedOptions.length === 0) return;
    const correct = checkAnswer(currentQuestion, selectedOptions);
    setIsCorrect(correct);
    submitAnswer(currentQuestion.id, selectedOptions, correct);
    setShowFeedback(true);
    setHasAnswered(true);
  }, [currentQuestion, selectedOptions, submitAnswer]);

  const toggleFlag = useCallback(() => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentIndex)) next.delete(currentIndex);
      else next.add(currentIndex);
      return next;
    });
  }, [currentIndex]);

  const isLast = currentIndex >= questions.length - 1;
  const primaryAction = useCallback(() => {
    if (isTrainingMode && !hasAnswered) handleConfirmAnswer();
    else if (!isLast) jumpTo(currentIndex + 1);
    else setSheet('submit');
  }, [isTrainingMode, hasAnswered, handleConfirmAnswer, isLast, jumpTo, currentIndex]);

  // 鍵盤操作（規格 §10.2）：A–D／1–4 選選項、←/→ 換題、F 標記、Enter 主行動
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sheet !== 'none' || showImageModal) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      if (!currentQuestion) return;
      const key = e.key.toLowerCase();
      if (key === 'arrowleft') { e.preventDefault(); jumpTo(currentIndex - 1); }
      else if (key === 'arrowright') { e.preventDefault(); jumpTo(currentIndex + 1); }
      else if (key === 'f') toggleFlag();
      else if (key === 'enter' && target.tagName !== 'BUTTON') { e.preventDefault(); primaryAction(); }
      else {
        const letterIndex = ['a', 'b', 'c', 'd', 'e'].indexOf(key);
        const numberIndex = ['1', '2', '3', '4', '5'].indexOf(key);
        const optionIndex = letterIndex >= 0 ? letterIndex : numberIndex;
        if (optionIndex >= 0 && currentQuestion.options[optionIndex]) {
          handleOptionClick(currentQuestion.options[optionIndex].id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet, showImageModal, currentQuestion, currentIndex, jumpTo, toggleFlag, primaryAction, handleOptionClick]);

  if (!currentUser || !currentTest || !currentQuestion || questions.length === 0) {
    return null;
  }

  const effectiveAnswered = new Set(answeredIndexes);
  if (isExamMode && selectedOptions.length > 0) effectiveAnswered.add(currentIndex);
  const answeredCount = effectiveAnswered.size;
  const unansweredCount = questions.length - answeredCount;
  const dotStates: DotState[] = questions.map((_, i) => (effectiveAnswered.has(i) ? 'filled' : 'empty'));
  const groupIndexes = new Set(
    questions.map((q, i) => (isQuestionGroupQuestion(q) ? i : -1)).filter((i) => i >= 0)
  );
  const subjectColor = SUBJECT_COLOR[bank ?? ''] ?? 'var(--subj-security)';
  const favorited = isFavorite(currentUser.id, currentQuestion.id);
  const inGroup = isQuestionGroupQuestion(currentQuestion);

  // 題組範圍標籤：同 groupKey 的連續題號
  let groupRangeLabel = '';
  if (inGroup) {
    const key = getQuestionGroupKey(currentQuestion);
    const indexes = questions
      .map((q, i) => (getQuestionGroupKey(q) === key ? i : -1))
      .filter((i) => i >= 0);
    groupRangeLabel =
      indexes.length > 1
        ? `題組 ${indexes[0] + 1}–${indexes[indexes.length - 1] + 1}・共 ${indexes.length} 題`
        : `題組第 ${currentIndex + 1} 題`;
  }

  const bubbleState = (optionId: string): BubbleState => {
    const isSelected = selectedOptions.includes(optionId);
    const isCorrectOption = currentQuestion.correctAnswers.includes(optionId);
    if (showFeedback && isCorrectOption) return isSelected ? 'correct' : 'revealed-correct';
    if (showFeedback && isSelected && !isCorrectOption) return 'wrong';
    return isSelected ? 'selected' : 'idle';
  };

  const primaryLabel =
    isTrainingMode && !hasAnswered ? '確認答案' : !isLast ? '下一題' : '完成並交卷';

  return (
    <div className="test-page">
      <ExamTopBar
        subjectLabel={bank ? bankLabel(bank) : ''}
        subjectColor={subjectColor}
        modeLabel={isTrainingMode ? '即時檢誤' : state.orderMode === 'random' ? '隨機練習' : '整卷模考'}
        dotStates={dotStates}
        currentIndex={currentIndex}
        flagged={flagged}
        groupIndexes={groupIndexes}
        onJump={jumpTo}
        onExpandDots={() => setSheet('dots')}
        remainingSec={remainingSec}
        elapsedSec={elapsedSec}
        timeLimitSec={timeLimitSec}
        onSubmit={() => setSheet('submit')}
        onLeave={() => setSheet('leave')}
      />

      <div className="test-layout">
        <main className="test-main">
          <PaperSheet className="test-sheet" watermark="模擬考" ariaLabel={`第 ${currentIndex + 1} 題`}>
            {/* 邊欄：題號／標記／收藏 */}
            <div className="test-margin" aria-hidden="false">
              <span className="test-margin-number mono">{currentIndex + 1}</span>
              <span className="test-margin-total mono">/ {questions.length}</span>
              {inGroup && <span className="test-margin-group" style={{ background: subjectColor }} />}
              <button
                type="button"
                className={`test-margin-btn ${flagged.has(currentIndex) ? 'flagged' : ''}`}
                onClick={toggleFlag}
                aria-pressed={flagged.has(currentIndex)}
                aria-label={flagged.has(currentIndex) ? '取消標記此題' : '標記此題'}
              >
                <Flag size={18} fill={flagged.has(currentIndex) ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`test-margin-btn ${favorited ? 'favorited' : ''}`}
                onClick={() =>
                  favorited
                    ? removeFavorite(currentUser.id, currentQuestion.id)
                    : addFavorite(currentUser.id, currentQuestion)
                }
                aria-pressed={favorited}
                aria-label={favorited ? '取消收藏此題' : '收藏此題'}
              >
                <Heart size={18} fill={favorited ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 24 * direction }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 * direction }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="test-meta label-tag">
                  {currentQuestion.type === 'multiple' ? '複選題' : '單選題'}
                  {currentQuestion.year ? `・${currentQuestion.year} 梯次` : ''}
                  {currentQuestion.category ? `・${currentQuestion.category}` : ''}
                </p>

                {inGroup && (
                  <AttachmentPaper
                    groupKey={getQuestionGroupKey(currentQuestion)}
                    rangeLabel={groupRangeLabel}
                    subjectColor={subjectColor}
                  />
                )}

                <h2 className="test-question-text">
                  <RichText text={currentQuestion.question} />
                </h2>

                {questionIdsWithImages.has(currentQuestion.id) && (
                  <QuestionInlineImage
                    questionId={currentQuestion.id}
                    onEnlarge={() => setShowImageModal(true)}
                  />
                )}

                <div className="test-options" role="group" aria-label="選項">
                  {currentQuestion.options.map((option) => (
                    <BubbleOption
                      key={option.id}
                      optionId={option.id}
                      text={option.text}
                      state={bubbleState(option.id)}
                      type={currentQuestion.type}
                      disabled={isTrainingMode && hasAnswered}
                      onClick={() => handleOptionClick(option.id)}
                    />
                  ))}
                </div>

                {showFeedback && (
                  <MarginNote title={isCorrect ? '批改・答對了' : '批改・答錯了'} tone={isCorrect ? 'pass' : 'redpen'}>
                    {isCorrect ? '這一題塗對了，繼續下一題。' : '正確答案已用紅筆圈出，看完解析再往下。'}
                  </MarginNote>
                )}
                {currentQuestion.explanation && showFeedback && (
                  <MarginNote title="解析" tone="ink">
                    <RichText text={currentQuestion.explanation} />
                  </MarginNote>
                )}
              </motion.div>
            </AnimatePresence>
          </PaperSheet>
          <p className="test-keyboard-hint mono">鍵盤：A–D 選答・←/→ 換題・F 標記・Enter 下一題</p>
        </main>

        <aside className="test-board" aria-label="塗卡板">
          <PaperSheet className="test-board-sheet">
            <AnswerSheetDots
              states={dotStates}
              currentIndex={currentIndex}
              flagged={flagged}
              groupIndexes={groupIndexes}
              groupColor={subjectColor}
              onJump={jumpTo}
              variant="board"
              showFilter
            />
            <p className="test-board-count mono">
              已塗 {answeredCount}／{questions.length}・未答 {unansweredCount}
            </p>
          </PaperSheet>
        </aside>
      </div>

      <ExamActionBar
        onPrev={() => jumpTo(currentIndex - 1)}
        prevDisabled={currentIndex === 0}
        flagged={flagged.has(currentIndex)}
        onToggleFlag={toggleFlag}
        primaryLabel={primaryLabel}
        onPrimary={primaryAction}
        primaryDisabled={isTrainingMode && !hasAnswered && selectedOptions.length === 0}
        primaryIsFinish={isLast && !(isTrainingMode && !hasAnswered)}
      />

      <BottomSheet open={sheet === 'dots'} title="塗卡板・跳題" onClose={() => setSheet('none')}>
        <AnswerSheetDots
          states={dotStates}
          currentIndex={currentIndex}
          flagged={flagged}
          groupIndexes={groupIndexes}
          groupColor={subjectColor}
          onJump={(i) => {
            setSheet('none');
            jumpTo(i);
          }}
          variant="board"
          showFilter
        />
      </BottomSheet>

      <BottomSheet open={sheet === 'submit'} title="交卷確認" onClose={() => setSheet('none')}>
        {unansweredCount > 0 ? (
          <>
            <p className="test-sheet-alert">
              未答 <strong>{unansweredCount}</strong> 題，未作答將計為錯誤。
            </p>
            <AnswerSheetDots
              states={dotStates}
              currentIndex={currentIndex}
              flagged={flagged}
              groupIndexes={groupIndexes}
              groupColor={subjectColor}
              onJump={(i) => {
                setSheet('none');
                jumpTo(i);
              }}
              variant="board"
            />
            <p className="test-sheet-hint">點空心點可跳回該題補答。</p>
          </>
        ) : (
          <p className="test-sheet-ok">全部 {questions.length} 題都塗完了，可以交卷批改。</p>
        )}
        <div className="test-sheet-actions">
          <Button variant="secondary" size="lg" onClick={() => setSheet('none')}>
            返回作答
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              setSheet('none');
              doFinish(false);
            }}
          >
            確認交卷
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet open={sheet === 'leave'} title="離開作答？" onClose={() => setSheet('none')}>
        <p className="test-sheet-hint">
          已塗 {answeredCount}／{questions.length} 題。離開後回到首頁，本卷不會結算成紀錄。
        </p>
        <div className="test-sheet-actions">
          <Button variant="secondary" size="lg" onClick={() => setSheet('none')}>
            繼續作答
          </Button>
          <Button variant="error" size="lg" onClick={() => navigate('/home')}>
            離開本卷
          </Button>
        </div>
      </BottomSheet>

      <QuestionImageModal
        questionId={currentQuestion.id}
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
      />
    </div>
  );
};
