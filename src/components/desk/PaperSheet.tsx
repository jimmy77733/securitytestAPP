import React from 'react';
import { BindingHoles, StampWatermark, TapeStrip } from './DeskDecor';
import './desk.css';

interface PaperSheetProps {
  children: React.ReactNode;
  className?: string;
  /** 右緣凸出的科目索引標籤 */
  tab?: { label: string; color: string };
  onClick?: () => void;
  ariaLabel?: string;
  /** 紙面背景印章水印字（如科目簡稱／「模擬考」），極低透明度 */
  watermark?: string;
  /** 紙膠帶貼角位置 */
  tape?: 'tl' | 'tr';
  /** 左緣裝訂孔（預設開） */
  binding?: boolean;
}

/**
 * 試卷紙面：一張連續紙＋左紅邊欄＋硬影（規格 §4、§5）。
 * 題號／批改符號住在邊欄，內文在線右。
 */
export const PaperSheet: React.FC<PaperSheetProps> = ({
  children,
  className = '',
  tab,
  onClick,
  ariaLabel,
  watermark,
  tape,
  binding = true,
}) => (
  <section
    className={`dk-sheet ${onClick ? 'dk-sheet-clickable' : ''} ${className}`.trim()}
    onClick={onClick}
    aria-label={ariaLabel}
  >
    {binding && <BindingHoles />}
    {watermark && <StampWatermark text={watermark} />}
    {tape && <TapeStrip className={tape === 'tl' ? 'dk-tape-corner-tl' : 'dk-tape-corner-tr'} />}
    {tab && (
      <span className="dk-index-tab dk-index-tab-side" style={{ background: tab.color }} aria-hidden="true">
        {tab.label}
      </span>
    )}
    {children}
  </section>
);

/** 騎縫線分隔（規格 §5） */
export const Perforation: React.FC<{ label?: string }> = ({ label }) => (
  <div className="dk-perforation" aria-hidden="true">
    {label && <span className="dk-perforation-label label-tag">{label}</span>}
  </div>
);

/** 區段標題：左側 3px 科目色短豎線（規格 §3 H2） */
export const SectionHead: React.FC<{ title: string; color?: string; right?: React.ReactNode }> = ({
  title,
  color = 'var(--ink)',
  right,
}) => (
  <div className="dk-section-head">
    <h2 style={{ borderLeftColor: color }}>{title}</h2>
    {right}
  </div>
);

/** 索引標籤按鈕（閱讀模式選科，規格 §8.6） */
export const IndexTabButton: React.FC<{
  label: string;
  color: string;
  active: boolean;
  onClick: () => void;
}> = ({ label, color, active, onClick }) => (
  <button
    type="button"
    className={`dk-tab-btn ${active ? 'active' : ''}`}
    style={active ? { background: color } : { borderTopColor: color }}
    onClick={onClick}
    aria-pressed={active}
  >
    {label}
  </button>
);
