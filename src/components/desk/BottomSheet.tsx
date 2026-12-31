import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import './desk.css';

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** Bottom sheet（規格 §6.2、§11）：上圓角 24px、拖曳把手，交卷／離開確認與選擇器共用 */
export const BottomSheet: React.FC<BottomSheetProps> = ({ open, title, onClose, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="dk-sheet-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            className="dk-bottom-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '105%' }}
            animate={{ y: 0 }}
            exit={{ y: '105%' }}
            transition={{ duration: 0.38, ease: [0.34, 1.2, 0.64, 1] }}
          >
            <span className="dk-sheet-handle" aria-hidden="true" />
            <div className="dk-bottom-sheet-head">
              <h2>{title}</h2>
              <button type="button" className="dk-icon-btn" onClick={onClose} aria-label="關閉">
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="dk-bottom-sheet-body">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
