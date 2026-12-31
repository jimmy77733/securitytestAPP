import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  HeartOff,
  Image as ImageIcon,
  Send,
  X,
} from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useTestStore } from '@/store/testStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { OptionButton } from '@/components/OptionButton';
import { QuestionImageModal } from '@/components/QuestionImageModal';
import { QuestionGroupContentModal } from '@/components/QuestionGroupContentModal';
import { QuestionNavigator } from '@/components/QuestionNavigator';
import { RichText } from '@/components/RichText';
import { bankLabel } from '@/data/bankMeta';
import { checkAnswer, formatDuration } from '@/utils/questionUtils';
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
  const [showGroupContentModal, setShowGroupContentModal] = useState(false);
  const [now, setNow] = useState(() => Date.now());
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

  if (!currentUser || !currentTest || !currentQuestion || questions.length === 0) {
    return null;
  }

  const answeredIndexes = new Set<number>();
  currentTest.answers.forEach((a) => {
    if (a.selectedOptions.length === 0) return;
    const idx = questions.findIndex((q) => q.id === a.questionId);
    if (idx >= 0) answeredIndexes.add(idx);
  });
  // 目前這題尚未存檔的選取也算已作答（模擬考試模式）
  if (isExamMode && selectedOptions.length > 0) answeredIndexes.add(currentIndex);
  const answeredCount = answeredIndexes.size;
  const unansweredCount = questions.length - answeredCount;
  const progress = (answeredCount / questions.length) * 100;
  const timerUrgent = remainingSec !== null && remainingSec <= 300;

  const handleOptionClick = (optionId: string) => {
    if (isTrainingMode && hasAnswered) return; // 即時檢誤確認後鎖定
    setSelectedOptions((prev) =>
      currentQuestion.type === 'single'
        ? [optionId]
        : prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
    );
  };

  const jumpTo = (index: number) => {
    if (index === currentIndex) return;
    if (isExamMode) saveCurrentAnswer();
    goToQuestion(index);
  };

  const handleConfirmAnswer = () => {
    if (selectedOptions.length === 0) return;
    const correct = checkAnswer(currentQuestion, selectedOptions);
    setIsCorrect(correct);
    submitAnswer(currentQuestion.id, selectedOptions, correct);
    setShowFeedback(true);
    setHasAnswered(true);
  };

  const handleFinish = () => {
    if (unansweredCount > 0) {
      const ok = window.confirm(
        `還有 ${unansweredCount} 題未作答，未作答將計為錯誤。確定要交卷嗎？`
      );
      if (!ok) return;
    }
    doFinish(false);
  };

  const favorited = isFavorite(currentUser.id, currentQuestion.id);

  return (
    <div className="test-page">
      <header className="test-header">
        <div className="test-info">
          <span className="test-mode-badge">
            {bank ? bankLabel(bank) : ''}・{isTrainingMode ? '即時檢誤' : '模擬考試'}
          </span>
          <span className="question-counter">
            第 {currentIndex + 1} / {questions.length} 題・已作答 {answeredCount}
            {unansweredCount > 0 ? `・未答 ${unansweredCount}` : ''}
          </span>
        </div>
        <div className="test-header-actions">
          <span
            className={`test-timer ${timerUrgent ? 'urgent' : ''}`}
            role="timer"
            aria-label={
              remainingSec !== null
                ? `剩餘時間 ${formatDuration(Math.max(0, remainingSec))}`
                : `已用時間 ${formatDuration(elapsedSec)}`
            }
          >
            <Clock size={18} aria-hidden="true" />
            {remainingSec !== null
              ? `剩餘 ${formatDuration(Math.max(0, remainingSec))}`
              : `已用 ${formatDuration(elapsedSec)}`}
          </span>
          <Button variant="primary" size="sm" onClick={handleFinish}>
            <Send size={16} aria-hidden="true" />
            交卷
          </Button>
        </div>
        <div
          className="progress-bar-container"
          role="progressbar"
          aria-valuenow={answeredCount}
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-label="作答進度"
        >
          <div className="progress-bar" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <div className="test-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.2 }}
          >
            <Card
              className={`question-card ${showFeedback && !isCorrect ? 'shake' : ''} ${showFeedback && isCorrect ? 'flash-green' : ''}`}
            >
              <div className="question-meta-row">
                <span className="question-meta-chip">
                  {currentQuestion.type === 'multiple' ? '複選題' : '單選題'}
                </span>
                {currentQuestion.year && (
                  <span className="question-meta-chip">{currentQuestion.year} 梯次</span>
                )}
                {currentQuestion.category && (
                  <span className="question-meta-chip">{currentQuestion.category}</span>
                )}
                <button
                  type="button"
                  className="favorite-toggle"
                  onClick={() =>
                    favorited
                      ? removeFavorite(currentUser.id, currentQuestion.id)
                      : addFavorite(currentUser.id, currentQuestion)
                  }
                  aria-pressed={favorited}
                  aria-label={favorited ? '取消收藏此題' : '收藏此題'}
                >
                  {favorited ? (
                    <Heart size={20} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <HeartOff size={20} aria-hidden="true" />
                  )}
                </button>
              </div>

              <h2 className="question-text">
                <RichText text={currentQuestion.question} />
              </h2>

              <div className="question-tools">
                {questionIdsWithImages.has(currentQuestion.id) && (
                  <Button variant="ghost" size="sm" onClick={() => setShowImageModal(true)}>
                    <ImageIcon size={18} aria-hidden="true" />
                    顯示圖片
                  </Button>
                )}
                {isQuestionGroupQuestion(currentQuestion) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowGroupContentModal(true)}
                  >
                    <ImageIcon size={18} aria-hidden="true" />
                    顯示題組題目
                  </Button>
                )}
              </div>

              <div className="options-container">
                {currentQuestion.options.map((option) => {
                  const isSelected = selectedOptions.includes(option.id);
                  const isCorrectOption = currentQuestion.correctAnswers.includes(option.id);
                  const isWrongSelected = isSelected && !isCorrectOption && showFeedback;
                  return (
                    <OptionButton
                      key={option.id}
                      optionId={option.id}
                      text={option.text}
                      isSelected={isSelected}
                      isCorrect={showFeedback && isCorrectOption}
                      isWrong={isWrongSelected}
                      showAnswer={showFeedback}
                      type={currentQuestion.type}
                      disabled={isTrainingMode && hasAnswered}
                      onClick={() => handleOptionClick(option.id)}
                    />
                  );
                })}
              </div>

              {showFeedback && (
                <motion.div
                  className={isCorrect ? 'feedback-correct' : 'feedback-wrong'}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="status"
                >
                  {isCorrect ? <Check size={24} aria-hidden="true" /> : <X size={24} aria-hidden="true" />}
                  <span>{isCorrect ? '答對了' : '答錯了，正確答案已標示'}</span>
                </motion.div>
              )}

              {currentQuestion.explanation && showFeedback && (
                <div className="explanation">
                  <h4>解析</h4>
                  <RichText text={currentQuestion.explanation} />
                </div>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>

        <div className="test-navigation">
          <Button
            variant="secondary"
            onClick={() => jumpTo(currentIndex - 1)}
            disabled={currentIndex === 0}
          >
            <ChevronLeft size={20} aria-hidden="true" />
            上一題
          </Button>

          {isTrainingMode && !hasAnswered ? (
            <Button
              variant="primary"
              onClick={handleConfirmAnswer}
              disabled={selectedOptions.length === 0}
            >
              確認答案
            </Button>
          ) : currentIndex < questions.length - 1 ? (
            <Button variant="primary" onClick={() => jumpTo(currentIndex + 1)}>
              下一題
              <ChevronRight size={20} aria-hidden="true" />
            </Button>
          ) : (
            <Button variant="success" onClick={handleFinish}>
              完成並交卷
              <Send size={18} aria-hidden="true" />
            </Button>
          )}
        </div>

        <QuestionNavigator
          total={questions.length}
          currentIndex={currentIndex}
          answeredIndexes={answeredIndexes}
          onJump={jumpTo}
        />
      </div>

      <QuestionImageModal
        questionId={currentQuestion.id}
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
      />
      <QuestionGroupContentModal
        groupKey={getQuestionGroupKey(currentQuestion)}
        isOpen={showGroupContentModal}
        onClose={() => setShowGroupContentModal(false)}
      />
    </div>
  );
};
