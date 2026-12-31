import React from 'react';
import './desk.css';

/**
 * 考場桌面裝飾小組件（2026-12-31 牛皮紙打磨第三輪）。
 * 全部 aria-hidden＋pointer-events:none，不遮內容、不擋操作；
 * 樣式在 desk.css「桌面裝飾」段，顏色走 token（膠帶／鉛筆為文具色）。
 */

/** 紙膠帶貼角：半透明米黃、撕邊、微旋轉，貼在試卷紙角／撕曆上緣 */
export const TapeStrip: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span className={`dk-tape ${className}`.trim()} aria-hidden="true" />
);

/** 迴紋針（SVG 線條）：夾在附件紙／試卷邊 */
export const PaperClipDecor: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    className={`dk-paperclip ${className}`.trim()}
    viewBox="0 0 24 52"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M7 46 V14 a5 5 0 0 1 10 0 V40 a3.4 3.4 0 0 1 -6.8 0 V18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M8.6 46 V15.5"
      fill="none"
      stroke="rgb(255 255 255 / 0.55)"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
  </svg>
);

/** 紅筆手寫批註感裝飾字（楷體 fallback，低調不搶內容） */
export const HandNote: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <span className={`dk-handnote ${className}`.trim()} aria-hidden="true">
    {children}
  </span>
);

/** 印章水印：大而淡的科目／「模擬考」字樣壓在紙面背景（z-index:-1，文字永遠在上） */
export const StampWatermark: React.FC<{ text: string }> = ({ text }) => (
  <span className="dk-watermark" aria-hidden="true">
    <span className="dk-watermark-inner">{text}</span>
  </span>
);

/** 試卷左緣裝訂孔＋騎縫虛線（紙面背景層，不與邊欄題號搶位） */
export const BindingHoles: React.FC = () => <span className="dk-binding" aria-hidden="true" />;

/** 2B 鉛筆（SVG 小插圖，桌面散落用） */
const PencilDecor: React.FC = () => (
  <svg className="dk-scatter-pencil" viewBox="0 0 44 300" aria-hidden="true" focusable="false">
    {/* 橡皮擦＋金屬箍 */}
    <rect x="13" y="2" width="18" height="20" rx="4" fill="#e8a7b0" />
    <rect x="12" y="20" width="20" height="14" fill="#c9ccd1" />
    <rect x="12" y="24" width="20" height="2.4" fill="#9aa0a8" />
    <rect x="12" y="29" width="20" height="2.4" fill="#9aa0a8" />
    {/* 筆身：六角切面三段明暗 */}
    <rect x="12" y="34" width="7" height="208" fill="#d98a26" />
    <rect x="19" y="34" width="7" height="208" fill="#f0a832" />
    <rect x="26" y="34" width="6" height="208" fill="#c2761d" />
    <text x="22.5" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill="#5c3a10" transform="rotate(90 22.5 150)">
      2B
    </text>
    {/* 木頭尖＋石墨芯 */}
    <polygon points="12,242 32,242 22,282" fill="#ecd3ac" />
    <polygon points="19.5,263 24.5,263 22,282" fill="#33383f" />
    <polygon points="20.6,272 23.4,272 22,282" fill="#171b20" />
  </svg>
);

/** 橡皮擦（藍白紙套，SVG 小插圖） */
const EraserDecor: React.FC = () => (
  <svg className="dk-scatter-eraser" viewBox="0 0 120 52" aria-hidden="true" focusable="false">
    <rect x="4" y="10" width="112" height="36" rx="7" fill="#f4f1e8" />
    <rect x="4" y="10" width="112" height="10" rx="5" fill="#ffffff" opacity="0.65" />
    <rect x="30" y="10" width="62" height="36" fill="#31567d" />
    <rect x="30" y="10" width="62" height="9" fill="#ffffff" opacity="0.22" />
    <text x="61" y="34" textAnchor="middle" fontSize="12.5" fontWeight="700" letterSpacing="2" fill="#f4f1e8">
      ERASER
    </text>
    <rect x="4" y="10" width="112" height="36" rx="7" fill="none" stroke="rgb(59 36 12 / 0.18)" />
  </svg>
);

/** 橡皮擦屑／鉛筆屑小簇 */
const ShavingsDecor: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg className={`dk-scatter-shavings ${className}`.trim()} viewBox="0 0 90 40" aria-hidden="true" focusable="false">
    <g fill="#e9dcc2">
      <ellipse cx="14" cy="26" rx="7" ry="3" transform="rotate(-18 14 26)" />
      <ellipse cx="34" cy="16" rx="6" ry="2.6" transform="rotate(24 34 16)" />
      <ellipse cx="56" cy="28" rx="8" ry="3.2" transform="rotate(-8 56 28)" />
      <ellipse cx="76" cy="18" rx="5.4" ry="2.4" transform="rotate(32 76 18)" />
    </g>
    <g fill="#4a4038">
      <circle cx="24" cy="32" r="1.7" />
      <circle cx="46" cy="22" r="1.4" />
      <circle cx="66" cy="34" r="1.8" />
      <circle cx="84" cy="28" r="1.3" />
      <circle cx="8" cy="14" r="1.3" />
    </g>
    <path d="M40 34 q6 -7 14 -5" fill="none" stroke="#c98d4b" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/**
 * 桌面散落文具（fixed 在桌面層、試卷之下）：桌面露出邊角才看得到，
 * 手機自動隱藏鉛筆／橡皮擦、只留小屑簇，避免擁擠（desk.css media query）。
 */
export const DeskScatter: React.FC = () => (
  <div className="dk-scatter" aria-hidden="true">
    <PencilDecor />
    <EraserDecor />
    <ShavingsDecor className="dk-scatter-shavings-a" />
    <ShavingsDecor className="dk-scatter-shavings-b" />
  </div>
);
