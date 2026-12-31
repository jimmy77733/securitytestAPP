import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, ClipboardList, Flag, Heart, Home, ChevronLeft, ChevronRight, Monitor, Moon, Sun } from 'lucide-react';
import { useThemeStore } from '@/store/themeStore';
import './desk.css';

const NAV_ITEMS = [
  { key: 'home', label: '首頁', path: '/home', icon: Home },
  { key: 'reading', label: '閱讀', path: '/reading', icon: BookOpen },
  { key: 'records', label: '紀錄', path: '/records', icon: ClipboardList },
  { key: 'favorites', label: '收藏', path: '/reading', icon: Heart },
] as const;

/**
 * 浮動底欄（規格 §6.1）：墨色玻璃膠囊、螢光黃選中指示器滑動；
 * 桌面改頂部置中浮動膠囊（§6.3）。作答頁與使用者選擇頁不顯示。
 */
export const FloatingDock: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { mode: themeMode, cycleTheme } = useThemeStore();

  if (location.pathname === '/' || location.pathname.startsWith('/test/')) return null;

  const activeKey =
    location.pathname === '/home' || location.pathname.startsWith('/test-setup')
      ? 'home'
      : location.pathname === '/records' || location.pathname === '/result'
        ? 'records'
        : location.pathname === '/reading'
          ? (location.state as { bank?: string } | null)?.bank === 'favorites'
            ? 'favorites'
            : 'reading'
          : 'home';
  const activeIndex = NAV_ITEMS.findIndex((item) => item.key === activeKey);

  const go = (key: (typeof NAV_ITEMS)[number]['key'], path: string) => {
    if (key === 'favorites') navigate(path, { state: { bank: 'favorites' } });
    else navigate(path);
  };

  return (
    <nav className="dk-dock" aria-label="主導覽">
      <span
        className="dk-dock-indicator"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
        aria-hidden="true"
      />
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            className={`dk-dock-item ${active ? 'active' : ''}`}
            onClick={() => go(item.key, item.path)}
            aria-current={active ? 'page' : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        );
      })}
      <button
        type="button"
        className="dk-dock-theme"
        onClick={() => cycleTheme()}
        title={themeMode === 'system' ? '跟隨系統' : themeMode === 'light' ? '明亮' : '黑暗'}
        aria-label="切換背景風格"
      >
        {themeMode === 'system' && <Monitor size={18} aria-hidden="true" />}
        {themeMode === 'light' && <Sun size={18} aria-hidden="true" />}
        {themeMode === 'dark' && <Moon size={18} aria-hidden="true" />}
      </button>
    </nav>
  );
};

interface ExamActionBarProps {
  onPrev: () => void;
  prevDisabled: boolean;
  flagged: boolean;
  onToggleFlag: () => void;
  /** 主行動：下一題／確認答案／完成交卷 */
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
  primaryIsFinish?: boolean;
}

/** 作答操作列浮動膠囊（規格 §6.2）：上一題／標記／下一題（螢光黃主行動） */
export const ExamActionBar: React.FC<ExamActionBarProps> = ({
  onPrev,
  prevDisabled,
  flagged,
  onToggleFlag,
  primaryLabel,
  onPrimary,
  primaryDisabled = false,
  primaryIsFinish = false,
}) => (
  <div className="dk-exam-bar" role="group" aria-label="作答操作">
    <button type="button" className="dk-exam-bar-btn" onClick={onPrev} disabled={prevDisabled}>
      <ChevronLeft size={20} aria-hidden="true" />
      上一題
    </button>
    <button
      type="button"
      className={`dk-exam-bar-btn dk-flag-btn ${flagged ? 'flagged' : ''}`}
      onClick={onToggleFlag}
      aria-pressed={flagged}
      aria-label={flagged ? '取消標記此題' : '標記此題'}
    >
      <Flag size={18} fill={flagged ? 'currentColor' : 'none'} aria-hidden="true" />
      標記
    </button>
    <button
      type="button"
      className={`dk-exam-bar-primary ${primaryIsFinish ? 'finish' : ''}`}
      onClick={onPrimary}
      disabled={primaryDisabled}
    >
      {primaryLabel}
      {!primaryIsFinish && <ChevronRight size={20} aria-hidden="true" />}
    </button>
  </div>
);
