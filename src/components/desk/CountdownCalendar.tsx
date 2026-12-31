import React from 'react';
import { daysUntilExam } from '@/data/bankMeta';
import { HandNote, TapeStrip } from './DeskDecor';
import './desk.css';

interface CountdownCalendarProps {
  examDate: Date;
  /** 例：「天後・2027-04-24 三場連考」 */
  caption: string;
}

/**
 * 撕曆倒數（規格 §7.3）：全站只在首頁出現一次。
 * 刻度條＝剩餘天數（上限 120 格），天數減少時實心刻度跟著縮短，是日曆撕頁感、不是進度條。
 */
export const CountdownCalendar: React.FC<CountdownCalendarProps> = ({ examDate, caption }) => {
  const days = daysUntilExam(examDate);
  const totalTicks = 120;
  const solidTicks = Math.max(0, Math.min(totalTicks, days));
  const headline = days > 0 ? String(days) : days === 0 ? '0' : String(Math.abs(days));
  const unit = days > 0 ? caption : days === 0 ? '就是今天・三場連考' : '天前已考完';

  return (
    <div className="dk-countdown" aria-label={days > 0 ? `距離考試還有 ${days} 天` : unit}>
      <TapeStrip />
      <div className="dk-countdown-main">
        <span className="dk-countdown-days">{headline}</span>
        <span className="dk-countdown-caption">{unit}</span>
      </div>
      <div className="dk-countdown-ticks" aria-hidden="true">
        {Array.from({ length: totalTicks }, (_, i) => (
          <span key={i} className={i < solidTicks ? 'solid' : 'faded'} />
        ))}
      </div>
      <HandNote>加油，穩住！</HandNote>
    </div>
  );
};
