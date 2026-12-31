import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import './QuestionNavigator.css';

interface QuestionNavigatorProps {
  total: number;
  currentIndex: number;
  /** 已作答題目的 index 集合 */
  answeredIndexes: Set<number>;
  onJump: (index: number) => void;
}

/**
 * 題號導航：可跳題，未答題以虛線框＋警示色標記，
 * 可切換「只看未答」清單快速補答。
 */
export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  total,
  currentIndex,
  answeredIndexes,
  onJump,
}) => {
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);
  const unansweredCount = total - answeredIndexes.size;
  const indexes = Array.from({ length: total }, (_, i) => i).filter(
    (i) => !onlyUnanswered || !answeredIndexes.has(i)
  );

  return (
    <section className="question-navigator" aria-label="題號導航">
      <div className="question-navigator-head">
        <span className="question-navigator-title">
          <Flag size={16} aria-hidden="true" />
          題號導航
        </span>
        <span className="question-navigator-legend">
          <span className="legend-item legend-answered">已作答</span>
          <span className="legend-item legend-unanswered">未作答 {unansweredCount}</span>
        </span>
        <label className="question-navigator-filter">
          <input
            type="checkbox"
            checked={onlyUnanswered}
            onChange={(e) => setOnlyUnanswered(e.target.checked)}
          />
          只看未答
        </label>
      </div>
      {indexes.length === 0 ? (
        <p className="question-navigator-empty">全部題目都已作答。</p>
      ) : (
        <div className="question-grid">
          {indexes.map((index) => {
            const answered = answeredIndexes.has(index);
            return (
              <button
                key={index}
                type="button"
                className={`question-grid-item ${answered ? 'answered' : 'unanswered'} ${index === currentIndex ? 'current' : ''}`}
                onClick={() => onJump(index)}
                aria-label={`第 ${index + 1} 題${answered ? '，已作答' : '，未作答'}`}
                aria-current={index === currentIndex ? 'true' : undefined}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
