import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import './desk.css';

export type DotState = 'empty' | 'filled' | 'correct' | 'wrong' | 'unanswered';

interface AnswerSheetDotsProps {
  /** 每題狀態，index 即題序 */
  states: DotState[];
  currentIndex?: number;
  flagged?: Set<number>;
  /** 題組題 index（點下科目色短線連段） */
  groupIndexes?: Set<number>;
  groupColor?: string;
  onJump?: (index: number) => void;
  /** compact＝頂欄小點陣；board＝桌面塗卡板／展開面板（附題號）；map＝結果成績地圖 */
  variant?: 'compact' | 'board' | 'map';
  /** board 專用：顯示「只看未答」切換 */
  showFilter?: boolean;
}

const STATE_LABEL: Record<DotState, string> = {
  empty: '未作答',
  filled: '已作答',
  correct: '答對',
  wrong: '答錯',
  unanswered: '未作答',
};

/**
 * 塗卡點陣 OMR Dot Matrix（規格 §7.1）：進度＋跳題＋作答狀態圖，
 * 作答頂欄／展開 sheet／桌面塗卡板／結果地圖共用同一元件。
 */
export const AnswerSheetDots: React.FC<AnswerSheetDotsProps> = ({
  states,
  currentIndex,
  flagged,
  groupIndexes,
  groupColor = 'var(--subj-security)',
  onJump,
  variant = 'compact',
  showFilter = false,
}) => {
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);
  const unansweredCount = states.filter((s) => s === 'empty' || s === 'unanswered').length;
  const filledCount = states.length - unansweredCount;

  return (
    <div className={`dk-dots dk-dots-${variant}`}>
      {showFilter && (
        <div className="dk-dots-head">
          <span className="label-tag">塗卡板</span>
          <label className="dk-dots-filter">
            <input
              type="checkbox"
              checked={onlyUnanswered}
              onChange={(e) => setOnlyUnanswered(e.target.checked)}
            />
            只看未答（{unansweredCount}）
          </label>
        </div>
      )}
      <div
        className="dk-dots-grid"
        role={onJump ? 'group' : undefined}
        aria-label={`塗卡進度：已塗 ${filledCount}／${states.length}，未答 ${unansweredCount}`}
      >
        {states.map((state, index) => {
          const isCurrent = index === currentIndex;
          const isFlagged = flagged?.has(index);
          const dimmed = onlyUnanswered && state !== 'empty' && state !== 'unanswered';
          const dot = (
            <>
              <span className={`dk-dot state-${state} ${isCurrent ? 'current' : ''}`} />
              {isFlagged && <span className="dk-dot-flag" aria-hidden="true" />}
              {groupIndexes?.has(index) && (
                <span className="dk-dot-group" style={{ background: groupColor }} aria-hidden="true" />
              )}
              {variant !== 'compact' && <span className="dk-dot-num">{index + 1}</span>}
            </>
          );
          const cls = `dk-dot-cell ${dimmed ? 'dimmed' : ''}`;
          if (!onJump) {
            return (
              <span key={index} className={cls} title={`第 ${index + 1} 題・${STATE_LABEL[state]}`}>
                {dot}
              </span>
            );
          }
          return (
            <button
              key={index}
              type="button"
              className={cls}
              onClick={() => onJump(index)}
              aria-label={`第 ${index + 1} 題，${STATE_LABEL[state]}${isFlagged ? '，已標記' : ''}`}
              aria-current={isCurrent ? 'true' : undefined}
            >
              {dot}
            </button>
          );
        })}
      </div>
      {variant === 'compact' && (
        <p className="dk-dots-count mono">
          已塗 {filledCount}／{states.length}・未答 {unansweredCount}
        </p>
      )}
      {variant === 'board' && flagged && flagged.size > 0 && (
        <p className="dk-dots-flagged mono">
          <Flag size={13} aria-hidden="true" />
          標記：{[...flagged].sort((a, b) => a - b).map((i) => i + 1).join('、')}
        </p>
      )}
    </div>
  );
};
