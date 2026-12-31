import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserSelection } from '@/pages/UserSelection';
import { Home } from '@/pages/Home';
import { TestSetup } from '@/pages/TestSetup';
import { Test } from '@/pages/Test';
import { Result } from '@/pages/Result';
import { Reading } from '@/pages/Reading';
import { Records } from '@/pages/Records';
import { useQuestionStore } from '@/store/questionStore';
import { useThemeStore } from '@/store/themeStore';
import { preloadImageManifest } from '@/utils/questionImages';
import { useImportedImagesStore } from '@/store/importedImagesStore';
import { QUESTION_BANKS } from '@/data/bankMeta';
import { FloatingDock } from '@/components/desk/FloatingDock';
import { DeskScatter } from '@/components/desk/DeskDecor';
import '@/styles/globals.css';

function App() {
  useEffect(() => {
    useThemeStore.getState().setTheme(useThemeStore.getState().mode);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const { getQuestions } = useQuestionStore.getState();
      // 任一內建題庫為空就重新載入（涵蓋舊使用者只有 primary / intermediate 的情況）
      const hasEmptyBank = QUESTION_BANKS.some((bank) => getQuestions(bank).length === 0);
      if (hasEmptyBank) {
        import('@/data/questionBanks')
          .then((m) => {
            if (m.loadAllQuestionBanks) m.loadAllQuestionBanks();
          })
          .catch(() => {});
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // 預載入圖片 manifest 與本機離線匯入圖片（應用啟動時只執行一次）
  useEffect(() => {
    preloadImageManifest().catch(() => {});
    useImportedImagesStore.getState().load().catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <DeskScatter />
      <Routes>
        <Route path="/" element={<UserSelection />} />
        <Route path="/home" element={<Home />} />
        <Route path="/test-setup/:bank" element={<TestSetup />} />
        <Route path="/test/:bank/:mode" element={<Test />} />
        <Route path="/result" element={<Result />} />
        <Route path="/reading" element={<Reading />} />
        <Route path="/records" element={<Records />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <FloatingDock />
    </BrowserRouter>
  );
}

export default App;
