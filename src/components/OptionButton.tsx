import React from 'react';
import { Check, X } from 'lucide-react';
import type { QuestionType } from '@/types';
import { optionLabel } from '@/utils/questionUtils';
import { RichText } from './RichText';
import './OptionButton.css';

interface OptionButtonProps {
  optionId: string;
  text: string;
  isSelected: boolean;
  isCorrect?: boolean;
  isWrong?: boolean;
  showAnswer?: boolean;
  type: QuestionType;
  disabled?: boolean;
  onClick: () => void;
}

export const OptionButton: React.FC<OptionButtonProps> = ({
  optionId,
  text,
  isSelected,
  isCorrect,
  isWrong,
  showAnswer,
  type,
  disabled = false,
  onClick,
}) => {
  const isMultiple = type === 'multiple';
  const stateLabel = isWrong
    ? '，答錯'
    : showAnswer && isCorrect
      ? '，正確答案'
      : isSelected
        ? '，已選取'
        : '';

  return (
    <button
      type="button"
      className={`option-btn ${isSelected ? 'selected' : ''} ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''} ${showAnswer ? 'show-answer' : ''} ${isMultiple ? 'multiple' : 'single'}`}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={isSelected}
      aria-label={`選項 ${optionLabel(optionId)}${stateLabel}`}
    >
      <span className="option-indicator" aria-hidden="true">
        {isMultiple ? (
          <span className={`checkbox ${isSelected ? 'checked' : ''}`}>
            {isSelected && <Check size={16} />}
          </span>
        ) : (
          <span className={`radio ${isSelected ? 'checked' : ''}`}>
            {isSelected && <span className="radio-dot" />}
          </span>
        )}
      </span>
      <span className="option-letter" aria-hidden="true">
        {optionLabel(optionId)}
      </span>
      <span className="option-text">
        <RichText text={text} />
      </span>
      {showAnswer && isCorrect && <span className="correct-badge">正確解答</span>}
      {isWrong && <X size={20} className="wrong-icon" aria-hidden="true" />}
    </button>
  );
};
