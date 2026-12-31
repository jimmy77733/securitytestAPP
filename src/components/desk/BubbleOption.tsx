import React from 'react';
import type { QuestionType } from '@/types';
import { optionLabel } from '@/utils/questionUtils';
import { RichText } from '../RichText';
import './desk.css';

export type BubbleState = 'idle' | 'selected' | 'correct' | 'wrong' | 'revealed-correct';

interface BubbleOptionProps {
  optionId: string;
  text: string;
  state: BubbleState;
  type?: QuestionType;
  disabled?: boolean;
  /** 唯讀呈現（結果檢討／閱讀模式），不渲染成按鈕 */
  readOnly?: boolean;
  onClick?: () => void;
}

/**
 * 塗卡列（規格 §5、§8.3）：無框列，左字母泡泡，選取＝泡泡填墨＋螢光劃記掃過；
 * 答對＝印泥綠泡泡＋紅筆圈描繪；答錯＝紅筆斜線＋shake。
 */
export const BubbleOption: React.FC<BubbleOptionProps> = ({
  optionId,
  text,
  state,
  type = 'single',
  disabled = false,
  readOnly = false,
  onClick,
}) => {
  const label = optionLabel(optionId);
  const filled = state === 'selected' || state === 'correct' || state === 'wrong' || state === 'revealed-correct';
  const stateLabel =
    state === 'wrong'
      ? '，答錯'
      : state === 'correct' || state === 'revealed-correct'
        ? '，正確答案'
        : state === 'selected'
          ? '，已選取'
          : '';

  const inner = (
    <>
      <span className="dk-bubble-wrap" aria-hidden="true">
        <span className={`dk-bubble ${type === 'multiple' ? 'dk-bubble-square' : ''} ${filled ? 'filled' : ''}`}>
          <span className="dk-bubble-fill" />
          <span className="dk-bubble-letter">{label}</span>
        </span>
        {(state === 'correct' || state === 'revealed-correct') && (
          <svg className="dk-redpen-circle" viewBox="0 0 44 40" aria-hidden="true">
            <ellipse cx="22" cy="20" rx="19" ry="16" pathLength={100} />
          </svg>
        )}
        {state === 'wrong' && (
          <svg className="dk-redpen-slash" viewBox="0 0 44 40" aria-hidden="true">
            <line x1="6" y1="34" x2="38" y2="6" pathLength={100} />
          </svg>
        )}
      </span>
      <span className="dk-bubble-text">
        <span className="dk-highlight-sweep">
          <RichText text={text} />
        </span>
      </span>
      {(state === 'correct' || state === 'revealed-correct') && (
        <span className="dk-bubble-note dk-note-pass">正解</span>
      )}
      {state === 'wrong' && <span className="dk-bubble-note dk-note-wrong">你選的</span>}
    </>
  );

  const className = `dk-bubble-row state-${state} ${readOnly ? 'read-only' : ''}`;

  if (readOnly) {
    return (
      <div className={className} aria-label={`選項 ${label}${stateLabel}`}>
        {inner}
      </div>
    );
  }
  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === 'selected' || state === 'correct' || state === 'wrong'}
      aria-label={`選項 ${label}${stateLabel}`}
    >
      {inner}
    </button>
  );
};
