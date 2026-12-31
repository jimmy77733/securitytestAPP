import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { formatDuration } from '@/utils/questionUtils';
import { AnswerSheetDots, type DotState } from './AnswerSheetDots';
import './desk.css';

interface ExamTopBarProps {
  subjectLabel: string;
  subjectColor: string;
  modeLabel: string;
  dotStates: DotState[];
  currentIndex: number;
  flagged: Set<number>;
  groupIndexes: Set<number>;
  onJump: (index: number) => void;
  onExpandDots: () => void;
  /** 剩餘秒數；null＝不倒數（顯示已用時間） */
  remainingSec: number | null;
  elapsedSec: number;
  timeLimitSec: number | null;
  onSubmit: () => void;
  onLeave: () => void;
}

/**
 * 考試頂欄（規格 §6.2、§7.2）：sticky 玻璃條，
 * 左＝科目索引標籤＋模式、中＝塗卡點陣、右＝考場時鐘（圓環＋Mono）＋紅描邊交卷。
 * 手機點陣獨立成第二列，避免與計時擠壓；桌面點陣由右側塗卡板取代。
 */
export const ExamTopBar: React.FC<ExamTopBarProps> = ({
  subjectLabel,
  subjectColor,
  modeLabel,
  dotStates,
  currentIndex,
  flagged,
  groupIndexes,
  onJump,
  onExpandDots,
  remainingSec,
  elapsedSec,
  timeLimitSec,
  onSubmit,
  onLeave,
}) => {
  const urgent = remainingSec !== null && remainingSec <= 300;
  const lastMinute = remainingSec !== null && remainingSec <= 60 && remainingSec > 0;
  const ratio =
    remainingSec !== null && timeLimitSec ? Math.max(0, Math.min(1, remainingSec / timeLimitSec)) : 1;
  const circumference = 2 * Math.PI * 8;

  return (
    <header className="dk-topbar">
      <div className="dk-topbar-row">
        <button type="button" className="dk-icon-btn dk-topbar-leave" onClick={onLeave} aria-label="離開作答">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <span className="dk-topbar-tab" style={{ background: subjectColor }}>
          {subjectLabel}
        </span>
        <span className="label-tag dk-topbar-mode">{modeLabel}</span>
        <span className="dk-topbar-spacer" />
        <span
          className={`dk-clock ${urgent ? 'urgent' : ''} ${lastMinute ? 'last-minute' : ''}`}
          role="timer"
          aria-label={
            remainingSec !== null
              ? `剩餘時間 ${formatDuration(Math.max(0, remainingSec))}`
              : `已用時間 ${formatDuration(elapsedSec)}`
          }
        >
          <svg className="dk-clock-ring" viewBox="0 0 20 20" aria-hidden="true">
            <circle className="track" cx="10" cy="10" r="8" />
            <circle
              className="arc"
              cx="10"
              cy="10"
              r="8"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - ratio)}
              style={{ stroke: urgent ? 'var(--redpen)' : subjectColor }}
            />
          </svg>
          <span className="mono dk-clock-text">
            {remainingSec !== null ? formatDuration(Math.max(0, remainingSec)) : formatDuration(elapsedSec)}
          </span>
        </span>
        <button type="button" className="dk-submit-btn" onClick={onSubmit}>
          交卷
        </button>
      </div>
      <div className="dk-topbar-dots">
        <AnswerSheetDots
          states={dotStates}
          currentIndex={currentIndex}
          flagged={flagged}
          groupIndexes={groupIndexes}
          groupColor={subjectColor}
          onJump={onJump}
          variant="compact"
        />
        <button type="button" className="dk-dots-expand" onClick={onExpandDots}>
          展開
        </button>
      </div>
    </header>
  );
};
