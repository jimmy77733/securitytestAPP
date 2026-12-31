import React, { useState, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, ArrowRight, ChevronRight, RefreshCw } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useQuestionStore } from '@/store/questionStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useImportedImagesStore } from '@/store/importedImagesStore';
import { Button } from '@/components/Button';
import { QuestionImageModal } from '@/components/QuestionImageModal';
import { PaperSheet, SectionHead, IndexTabButton } from '@/components/desk/PaperSheet';
import { SUBJECT_COLOR } from '@/components/desk/subjectColor';
import { BubbleOption } from '@/components/desk/BubbleOption';
import { BottomSheet } from '@/components/desk/BottomSheet';
import { AttachmentPaper, MarginNote } from '@/components/desk/AttachmentPaper';
import { getQuestionIdsWithImagesSync } from '@/utils/questionImages';
import { getQuestionGroupKey, isQuestionGroupQuestion } from '@/utils/questionGroupUtils';
import {
  getStoredFrequency,
  setStoredFrequency,
  getHighFrequencyQuestionIds,
  getFrequencyInfoForQuestion,
  computeFrequencyByCategory,
} from '@/utils/questionFrequency';
import { BANK_META, QUESTION_BANKS, bankLabel } from '@/data/bankMeta';
import { RichText } from '@/components/RichText';
import type { QuestionBank, Question } from '@/types';
import './Reading.css';

const InlineImage: React.FC<{ questionId: string; onEnlarge: () => void }> = ({ questionId, onEnlarge }) => {
  const url = useImportedImagesStore((s) => s.getUrl(questionId));
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className="reading-figure">
      <button type="button" className="reading-image-btn" onClick={onEnlarge} aria-label="放大題目圖片">
        <img src={url} alt="題目圖片" onError={() => setFailed(true)} />
      </button>
      <figcaption className="mono">題目圖片・點按放大</figcaption>
    </figure>
  );
};

export const Reading: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useUserStore();
  const { getQuestions, getAvailableYears, getAvailableCategories } = useQuestionStore();
  const { isFavorite, addFavorite, removeFavorite, getFavorites } = useFavoriteStore();

  const wantFavorites = (location.state as { bank?: string } | null)?.bank === 'favorites';
  const [selectedBank, setSelectedBank] = useState<QuestionBank | 'favorites'>(
    wantFavorites ? 'favorites' : 'intermediate'
  );
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [hasStartedReading, setHasStartedReading] = useState(wantFavorites);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionIdsWithImages, setQuestionIdsWithImages] = useState<Set<string>>(new Set());
  const [showImageModal, setShowImageModal] = useState(false);
  const [useFrequencyFilter, setUseFrequencyFilter] = useState(false);
  const [showFrequencySyncModal, setShowFrequencySyncModal] = useState(false);
  const [frequencySyncing, setFrequencySyncing] = useState(false);
  const [frequencySyncResult, setFrequencySyncResult] = useState<'success' | { error: string } | null>(null);
  const [frequencyLastSyncedAt, setFrequencyLastSyncedAt] = useState<string | null>(null);
  const [picker, setPicker] = useState<'none' | 'year' | 'category'>('none');

  // 底欄「收藏」帶 state 進來時切換
  useEffect(() => {
    if (wantFavorites) {
      setSelectedBank('favorites');
      setHasStartedReading(true);
      setCurrentQuestion(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const availableYears = selectedBank !== 'favorites' ? getAvailableYears(selectedBank) : [];
  const availableCategories = selectedBank !== 'favorites' ? getAvailableCategories(selectedBank) : [];

  const bankQuestionCount = selectedBank !== 'favorites' ? getQuestions(selectedBank).length : 0;
  const favoritesCount = currentUser ? getFavorites(currentUser.id).length : 0;

  const frequencyData = selectedBank !== 'favorites' ? getStoredFrequency(selectedBank) : null;
  const frequencyDisplayTime = frequencyData?.lastSyncedAt
    ? new Date(frequencyData.lastSyncedAt).toLocaleString('zh-TW')
    : '尚未同步';

  const questions = useMemo(() => {
    let list: Question[];
    if (selectedBank === 'favorites') {
      list = currentUser ? getFavorites(currentUser.id).map((f) => f.question) : [];
    } else {
      list = getQuestions(selectedBank);
      if (!useFrequencyFilter && selectedYear) list = list.filter((q) => q.year === selectedYear);
      if (selectedCategory) list = list.filter((q) => q.category === selectedCategory);
      const storedFreq = getStoredFrequency(selectedBank);
      if (useFrequencyFilter && storedFreq?.byCategory) {
        const idSet = new Set<string>();
        if (selectedCategory && storedFreq.byCategory[selectedCategory]) {
          getHighFrequencyQuestionIds(storedFreq, selectedCategory).forEach((id) => idSet.add(id));
        } else {
          Object.keys(storedFreq.byCategory).forEach((cat) => {
            getHighFrequencyQuestionIds(storedFreq, cat).forEach((id) => idSet.add(id));
          });
        }
        list = list.filter((q) => idSet.has(q.id));
        list = [...list].sort((a, b) => {
          const fa = getFrequencyInfoForQuestion(storedFreq, a.id);
          const fb = getFrequencyInfoForQuestion(storedFreq, b.id);
          if (!fa && !fb) return 0;
          if (!fa) return 1;
          if (!fb) return -1;
          if (fb.count !== fa.count) return fb.count - fa.count;
          const yearA = fa.years[0] ?? a.year ?? '';
          const yearB = fb.years[0] ?? b.year ?? '';
          return yearA.localeCompare(yearB);
        });
      }
    }
    const seen = new Set<string>();
    return list.filter((q) => {
      if (seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    });
    // bankQuestionCount/favoritesCount/frequencyLastSyncedAt 為刻意的重算觸發器
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBank, selectedYear, selectedCategory, currentUser, getFavorites, getQuestions, bankQuestionCount, favoritesCount, useFrequencyFilter, frequencyLastSyncedAt]);

  useEffect(() => {
    if (questions.length > 0) {
      setQuestionIdsWithImages(getQuestionIdsWithImagesSync(questions));
    } else {
      setQuestionIdsWithImages(new Set());
    }
  }, [questions]);

  if (!currentUser) {
    navigate('/');
    return null;
  }

  const handleToggleFavorite = (question: Question) => {
    if (isFavorite(currentUser.id, question.id)) removeFavorite(currentUser.id, question.id);
    else addFavorite(currentUser.id, question);
  };

  const handleFrequencySync = async () => {
    if (selectedBank === 'favorites') return;
    setFrequencySyncing(true);
    setFrequencySyncResult(null);
    await new Promise<void>((r) => {
      requestAnimationFrame(() => requestAnimationFrame(() => r()));
    });
    const minWaitMs = 1000;
    const start = Date.now();
    try {
      const list = getQuestions(selectedBank);
      if (!Array.isArray(list)) throw new Error('無法取得題庫資料');
      const byCategory = computeFrequencyByCategory(list);
      setStoredFrequency(selectedBank, byCategory);
      setFrequencyLastSyncedAt(new Date().toISOString());
      const elapsed = Date.now() - start;
      await new Promise((r) => setTimeout(r, Math.max(0, minWaitMs - elapsed)));
      setFrequencySyncResult('success');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setFrequencySyncResult({ error: message || '同步過程發生錯誤' });
    } finally {
      setFrequencySyncing(false);
    }
  };

  const handleFrequencyFilterChange = (checked: boolean) => {
    setUseFrequencyFilter(checked);
    if (checked) setSelectedYear('');
    setCurrentQuestion(null);
  };

  const subjectColor =
    selectedBank === 'favorites' ? 'var(--redpen)' : SUBJECT_COLOR[selectedBank];
  const currentIndex = currentQuestion ? questions.findIndex((q) => q.id === currentQuestion.id) : -1;

  const pickerOptions =
    picker === 'year'
      ? [{ value: '', label: '不限制' }, ...availableYears.map((y) => ({ value: y, label: `${y} 梯次` }))]
      : [{ value: '', label: '不限制' }, ...availableCategories.map((c) => ({ value: c, label: c }))];

  return (
    <div className="reading-page">
      <main className="reading-container">
        <div className="reading-topline">
          <div>
            <p className="label-tag">Reading・螢光劃記正解</p>
            <h1 className="page-title">閱讀模式</h1>
          </div>
          {hasStartedReading ? (
            <Button variant="ghost" size="sm" onClick={() => setHasStartedReading(false)}>
              <ArrowLeft size={18} aria-hidden="true" />
              更換篩選
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => navigate('/home')}>
              返回首頁
            </Button>
          )}
        </div>

        {!hasStartedReading ? (
          <PaperSheet ariaLabel="選擇題庫與篩選">
            <SectionHead title="選擇題庫" color={subjectColor} />
            <div className="reading-tabs" role="group" aria-label="題庫">
              {QUESTION_BANKS.map((bank) => (
                <IndexTabButton
                  key={bank}
                  label={`${BANK_META[bank].shortName} ${getQuestions(bank).length}`}
                  color={SUBJECT_COLOR[bank]}
                  active={selectedBank === bank}
                  onClick={() => {
                    setSelectedBank(bank);
                    setSelectedYear('');
                    setSelectedCategory('');
                    setCurrentQuestion(null);
                  }}
                />
              ))}
              <IndexTabButton
                label={`收藏 ${favoritesCount}`}
                color="var(--redpen)"
                active={selectedBank === 'favorites'}
                onClick={() => {
                  setSelectedBank('favorites');
                  setSelectedYear('');
                  setSelectedCategory('');
                  setHasStartedReading(true);
                  setCurrentQuestion(null);
                }}
              />
            </div>

            {selectedBank !== 'favorites' && (
              <>
                <div className="reading-pickers">
                  {availableYears.length > 0 && (
                    <button
                      type="button"
                      className="reading-picker-row"
                      onClick={() => !useFrequencyFilter && setPicker('year')}
                      disabled={useFrequencyFilter}
                    >
                      <span className="reading-picker-label">梯次</span>
                      <span className="reading-picker-value mono">
                        {useFrequencyFilter ? '不限制（出題率模式）' : selectedYear ? `${selectedYear} 梯次` : '不限制'}
                      </span>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  )}
                  {availableCategories.length > 0 && (
                    <button type="button" className="reading-picker-row" onClick={() => setPicker('category')}>
                      <span className="reading-picker-label">類別</span>
                      <span className="reading-picker-value">{selectedCategory || '不限制'}</span>
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  )}
                  <div className="reading-picker-row">
                    <span className="reading-picker-label">出題率</span>
                    <label className="reading-checkbox">
                      <input
                        type="checkbox"
                        checked={useFrequencyFilter}
                        onChange={(e) => handleFrequencyFilterChange(e.target.checked)}
                      />
                      僅顯示最少出現 2 次（含）
                    </label>
                    <button
                      type="button"
                      className="reading-sync-btn"
                      onClick={() => {
                        setShowFrequencySyncModal(true);
                        setFrequencySyncResult(null);
                      }}
                    >
                      <RefreshCw size={15} aria-hidden="true" />
                      同步
                    </button>
                  </div>
                </div>
                {useFrequencyFilter && (
                  <p className="reading-hint">選擇出題率時，梯次固定為不限制。</p>
                )}
                <p className="reading-count mono" aria-live="polite">
                  符合條件 {questions.length} 題
                </p>
                <Button variant="primary" size="lg" fullWidth onClick={() => setHasStartedReading(true)}>
                  開始閱讀
                  <ArrowRight size={19} aria-hidden="true" />
                </Button>
              </>
            )}
          </PaperSheet>
        ) : (
          <div className="reading-layout">
            <PaperSheet className="reading-list-sheet" ariaLabel="題目列表">
              <SectionHead
                title={`${selectedBank === 'favorites' ? '已收藏' : BANK_META[selectedBank].shortName}・${questions.length} 題`}
                color={subjectColor}
              />
              <div className="reading-list">
                {questions.length === 0 ? (
                  <p className="reading-empty">
                    {selectedBank === 'favorites'
                      ? '尚無收藏題目 — 作答或閱讀時點邊欄愛心即可收藏。'
                      : '沒有符合篩選條件的題目，換個梯次或類別試試。'}
                  </p>
                ) : (
                  questions.map((question, index) => {
                    const freqInfo =
                      useFrequencyFilter && frequencyData
                        ? getFrequencyInfoForQuestion(frequencyData, question.id)
                        : null;
                    return (
                      <button
                        key={question.id}
                        type="button"
                        className={`reading-list-item ${currentQuestion?.id === question.id ? 'active' : ''}`}
                        onClick={() => setCurrentQuestion(question)}
                        aria-current={currentQuestion?.id === question.id ? 'true' : undefined}
                      >
                        <span className="reading-list-num mono">{index + 1}</span>
                        <span className="reading-list-main">
                          <span className="reading-list-text">
                            {question.question.replace(/```[\w+-]*/g, '').replace(/\s+/g, ' ').substring(0, 64)}
                            {question.question.length > 64 ? '…' : ''}
                          </span>
                          <span className="reading-list-meta mono">
                            {question.year ? `${question.year} 梯次` : ''}
                            {question.type === 'multiple' ? '・複選' : ''}
                            {freqInfo ? `・出現 ${freqInfo.count} 次（${freqInfo.years.join('、')}）` : ''}
                          </span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </PaperSheet>

            <div className="reading-detail">
              {currentQuestion ? (
                <PaperSheet
                  key={currentQuestion.id}
                  className="reading-detail-sheet"
                  watermark="模擬考"
                  tab={{
                    label: bankLabel(currentQuestion.questionBank),
                    color: SUBJECT_COLOR[currentQuestion.questionBank] ?? 'var(--subj-basic)',
                  }}
                  ariaLabel="題目內容"
                >
                  <span className="reading-margin-num mono">{currentIndex + 1}</span>
                  <button
                    type="button"
                    className={`reading-margin-fav ${isFavorite(currentUser.id, currentQuestion.id) ? 'favorited' : ''}`}
                    onClick={() => handleToggleFavorite(currentQuestion)}
                    aria-pressed={isFavorite(currentUser.id, currentQuestion.id)}
                    aria-label={isFavorite(currentUser.id, currentQuestion.id) ? '取消收藏此題' : '收藏此題'}
                  >
                    <Heart
                      size={18}
                      fill={isFavorite(currentUser.id, currentQuestion.id) ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>

                  <p className="test-meta label-tag">
                    {currentQuestion.type === 'multiple' ? '複選題' : '單選題'}
                    {currentQuestion.year ? `・${currentQuestion.year} 梯次` : ''}
                    {currentQuestion.category ? `・${currentQuestion.category}` : ''}
                  </p>

                  {useFrequencyFilter && frequencyData && (() => {
                    const freqInfo = getFrequencyInfoForQuestion(frequencyData, currentQuestion.id);
                    if (!freqInfo) return null;
                    const categoryQuestions =
                      selectedBank !== 'favorites'
                        ? getQuestions(selectedBank).filter((q) => q.category === currentQuestion.category)
                        : [];
                    const totalYearsInCategory = new Set(
                      categoryQuestions.map((q) => q.year).filter(Boolean)
                    ).size;
                    const percentage =
                      totalYearsInCategory > 0
                        ? Math.round((freqInfo.years.length / totalYearsInCategory) * 100)
                        : null;
                    return (
                      <p className="reading-frequency mono">
                        出現 <strong>{freqInfo.count}</strong> 次
                        {percentage != null && `・${percentage}% 梯次出現`}
                        {'・年份：'}
                        {freqInfo.years.join('、')}
                      </p>
                    );
                  })()}

                  {isQuestionGroupQuestion(currentQuestion) && (
                    <AttachmentPaper
                      groupKey={getQuestionGroupKey(currentQuestion)}
                      rangeLabel="題組附件"
                      subjectColor={SUBJECT_COLOR[currentQuestion.questionBank] ?? 'var(--subj-basic)'}
                    />
                  )}

                  <h2 className="reading-question-text">
                    <RichText text={currentQuestion.question} />
                  </h2>

                  {questionIdsWithImages.has(currentQuestion.id) && (
                    <InlineImage questionId={currentQuestion.id} onEnlarge={() => setShowImageModal(true)} />
                  )}

                  <div>
                    {currentQuestion.options.map((option) => {
                      const isCorrect = currentQuestion.correctAnswers.includes(option.id);
                      return (
                        <BubbleOption
                          key={option.id}
                          optionId={option.id}
                          text={option.text}
                          state={isCorrect ? 'revealed-correct' : 'idle'}
                          type={currentQuestion.type}
                          readOnly
                        />
                      );
                    })}
                  </div>

                  {currentQuestion.explanation && (
                    <MarginNote title="解析" tone="ink">
                      <RichText text={currentQuestion.explanation} />
                    </MarginNote>
                  )}
                </PaperSheet>
              ) : (
                <PaperSheet className="reading-placeholder">
                  <p>從題目列表選一題，正解會以螢光劃記與紅筆圈標出。</p>
                </PaperSheet>
              )}
            </div>
          </div>
        )}
      </main>

      <BottomSheet
        open={picker !== 'none'}
        title={picker === 'year' ? '選擇梯次' : '選擇類別'}
        onClose={() => setPicker('none')}
      >
        <div role="listbox" aria-label={picker === 'year' ? '梯次' : '類別'}>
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
                  setCurrentQuestion(null);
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

      <BottomSheet
        open={showFrequencySyncModal && selectedBank !== 'favorites'}
        title="出題率同步"
        onClose={() => {
          if (!frequencySyncing) {
            setShowFrequencySyncModal(false);
            setFrequencySyncResult(null);
          }
        }}
      >
        {frequencySyncing ? (
          <p className="reading-sync-status">正在同步出題率資料…</p>
        ) : frequencySyncResult === 'success' ? (
          <p className="reading-sync-status success">同步成功，出題率資料已更新。</p>
        ) : frequencySyncResult && typeof frequencySyncResult === 'object' ? (
          <p className="reading-sync-status error">同步失敗：{frequencySyncResult.error}</p>
        ) : (
          <>
            <p className="reading-sync-status">上次同步時間：{frequencyDisplayTime}</p>
            <p className="reading-hint">
              是否執行同步？將依題目內容相似度（80%）分析目前題庫總年度內，重複題目與出現次數。
            </p>
          </>
        )}
        <div className="reading-sync-actions">
          {frequencySyncing ? null : frequencySyncResult ? (
            <Button
              variant="primary"
              size="lg"
              onClick={() => {
                setShowFrequencySyncModal(false);
                setFrequencySyncResult(null);
              }}
            >
              關閉
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => {
                  setShowFrequencySyncModal(false);
                  setFrequencySyncResult(null);
                }}
              >
                取消
              </Button>
              <Button variant="primary" size="lg" onClick={() => void handleFrequencySync()}>
                確認同步
              </Button>
            </>
          )}
        </div>
      </BottomSheet>

      {currentQuestion && (
        <QuestionImageModal
          questionId={currentQuestion.id}
          isOpen={showImageModal}
          onClose={() => setShowImageModal(false)}
        />
      )}
    </div>
  );
};
