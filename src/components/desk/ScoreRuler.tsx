import React from 'react';
import { PASS_SCORE } from '@/data/bankMeta';
import './desk.css';

interface ScoreRulerProps {
  /** 最近一次分數；null＝尚未測驗 */
  latest: number | null;
  /** 歷次分數（淡點散布） */
  history?: number[];
  compact?: boolean;
}

/**
 * 及格線刻度尺（規格 §7.4）：0–100 軸、70 分紅筆豎線、最近分數墨點、歷次淡點。
 * 取代百分比圓環與長條圖。
 */
export const ScoreRuler: React.FC<ScoreRulerProps> = ({ latest, history = [], compact = false }) => {
  const past = history.filter((s) => s !== latest);
  return (
    <div
      className={`dk-ruler ${compact ? 'compact' : ''}`}
      role="img"
      aria-label={
        latest === null
          ? `尚未測驗，及格線 ${PASS_SCORE} 分`
          : `最近一次 ${latest} 分，及格線 ${PASS_SCORE} 分`
      }
    >
      <div className="dk-ruler-track">
        {past.map((score, i) => (
          <span key={i} className="dk-ruler-dot past" style={{ left: `${score}%` }} />
        ))}
        <span className="dk-ruler-passline" style={{ left: `${PASS_SCORE}%` }} />
        {latest !== null && (
          <span
            className={`dk-ruler-dot latest ${latest >= PASS_SCORE ? 'pass' : 'fail'}`}
            style={{ left: `${latest}%` }}
          />
        )}
      </div>
      <div className="dk-ruler-labels mono" aria-hidden="true">
        <span>0</span>
        <span className="dk-ruler-passlabel" style={{ left: `${PASS_SCORE}%` }}>
          及格 {PASS_SCORE}
        </span>
        <span>100</span>
      </div>
    </div>
  );
};
