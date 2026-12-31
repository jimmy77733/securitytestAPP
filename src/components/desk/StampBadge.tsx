import React from 'react';
import './desk.css';

interface StampBadgeProps {
  text: string;
  subText?: string;
  tone: 'pass' | 'fail' | 'ink';
  size?: 'lg' | 'sm';
  /** 蓋章動畫（結果頁）；reduced motion 由全域 CSS 降級為淡入 */
  animate?: boolean;
}

/** 印章（規格 §5、§8.5）：雙框、Serif、旋轉 -8°，及格判定即印章 */
export const StampBadge: React.FC<StampBadgeProps> = ({ text, subText, tone, size = 'lg', animate = false }) => (
  <span
    className={`dk-stamp tone-${tone} size-${size} ${animate ? 'animate' : ''}`}
    role="img"
    aria-label={subText ? `${text}，${subText}` : text}
  >
    <span className="dk-stamp-text">{text}</span>
    {subText && <span className="dk-stamp-sub">{subText}</span>}
  </span>
);
