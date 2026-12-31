import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import './BuildSyncButton.css';

const BUILD_PROGRESS_MAX = 92;
const BUILD_PROGRESS_INTERVAL_MS = 800;
const BUILD_PROGRESS_STEP = 4;
const BUILD_PROGRESS_COMPLETE_DURATION_MS = 550;

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** 同步建置按鈕＋進度彈窗（呼叫伺服器 /api/trigger-build） */
export const BuildSyncButton: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState<{ success: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completeAnimationRef = useRef<number | null>(null);
  const progressRef = useRef(0);
  progressRef.current = progress;

  useEffect(() => {
    if (!loading) return;
    setProgress(0);
    progressTimerRef.current = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(p + BUILD_PROGRESS_STEP, BUILD_PROGRESS_MAX);
        if (next >= BUILD_PROGRESS_MAX && progressTimerRef.current) {
          clearInterval(progressTimerRef.current);
          progressTimerRef.current = null;
        }
        return next;
      });
    }, BUILD_PROGRESS_INTERVAL_MS);
    return () => {
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };
  }, [loading]);

  useEffect(() => {
    if (loading || !message) return;
    const startValue = progressRef.current;
    if (startValue >= 100) return;
    const startTime = performance.now();
    const animate = () => {
      const elapsed = performance.now() - startTime;
      const ratio = Math.min(1, elapsed / BUILD_PROGRESS_COMPLETE_DURATION_MS);
      setProgress(startValue + (100 - startValue) * easeOutCubic(ratio));
      if (ratio < 1) {
        completeAnimationRef.current = requestAnimationFrame(animate);
      } else {
        completeAnimationRef.current = null;
      }
    };
    completeAnimationRef.current = requestAnimationFrame(animate);
    return () => {
      if (completeAnimationRef.current != null) {
        cancelAnimationFrame(completeAnimationRef.current);
        completeAnimationRef.current = null;
      }
    };
  }, [loading, message]);

  const handleTriggerBuild = async () => {
    setLoading(true);
    setMessage(null);
    setProgress(0);
    setModalOpen(true);
    try {
      const base = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
      const res = await fetch(`${base}/api/trigger-build`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (data.success) {
        setMessage({ success: true, text: '已同步建置完成。' });
      } else {
        setMessage({
          success: false,
          text: data.error
            ? `建置失敗：${data.error}`
            : '建置失敗，請確認伺服器環境可執行 npm run build。',
        });
      }
    } catch {
      setMessage({
        success: false,
        text: '無法連線至建置服務，請確認以本機伺服器（或執行檔）方式運行。',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setModalOpen(false);
    setMessage(null);
    setProgress(0);
  };

  return (
    <>
      <button
        type="button"
        className="theme-toggle build-sync-btn"
        onClick={handleTriggerBuild}
        disabled={loading}
        title="同步建置最新版本"
        aria-label="同步建置最新版本"
      >
        <RefreshCw size={20} className={loading ? 'spin' : ''} />
      </button>
      {modalOpen && (
        <div
          className="build-sync-modal-overlay"
          onClick={() => {
            if (!loading && message && !message.success) handleClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="build-sync-modal-title"
        >
          <div className="build-sync-modal" onClick={(e) => e.stopPropagation()}>
            <h3 id="build-sync-modal-title" className="build-sync-modal-title">
              同步建置
            </h3>
            {loading || !message ? (
              <>
                <p className="build-sync-modal-status">正在同步建置系統資料中，請稍候…</p>
                <div className="build-sync-progress-wrap">
                  <div className="build-sync-progress-track">
                    <motion.div
                      className="build-sync-progress-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <span className="build-sync-progress-pct" aria-live="polite">
                    {Math.round(progress)}%
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className={message.success ? 'build-sync-success' : 'build-sync-error'}>
                  {message.text}
                </p>
                <div className="build-sync-progress-wrap build-sync-progress-done">
                  <div className="build-sync-progress-track">
                    <div className="build-sync-progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="build-sync-progress-pct" aria-live="polite">
                    {Math.round(progress)}%
                  </span>
                </div>
                {message.success ? (
                  <>
                    <p className="build-sync-refresh-hint">
                      點擊下方按鈕將主動刷新頁面以使用最新版本內容。
                    </p>
                    <button
                      type="button"
                      className="build-sync-modal-btn build-sync-confirm-btn"
                      onClick={() => window.location.reload()}
                    >
                      確認並刷新頁面
                    </button>
                  </>
                ) : (
                  <button type="button" className="build-sync-modal-btn" onClick={handleClose}>
                    關閉
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
