import React, { useState } from 'react';
import { ChevronDown, Paperclip } from 'lucide-react';
import { useQuestionStore } from '@/store/questionStore';
import { useImportedImagesStore } from '@/store/importedImagesStore';
import { RichText } from '../RichText';
import './desk.css';

const GroupImage: React.FC<{ imageId: string; index: number }> = ({ imageId, index }) => {
  const url = useImportedImagesStore((s) => s.getGroupImageUrl(imageId));
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <p className="dk-attachment-img-error">題組圖片 {index + 1} 載入失敗，請確認圖片檔案是否存在。</p>;
  }
  return (
    <figure className="dk-attachment-figure">
      <img src={url} alt={`題組圖片 ${index + 1}`} onError={() => setFailed(true)} />
      <figcaption className="mono">附件圖 {index + 1}</figcaption>
    </figure>
  );
};

interface AttachmentPaperProps {
  groupKey: string;
  /** 例：「題組 41–43」 */
  rangeLabel: string;
  subjectColor: string;
}

/**
 * 附件紙（規格 §8.4）：題組情境內嵌在試卷上，迴紋針標籤＋可收合，
 * 程式碼黑底內嵌（行號／捲動提示在 RichText），圖片直接完整呈現、不藏 modal。
 */
export const AttachmentPaper: React.FC<AttachmentPaperProps> = ({ groupKey, rangeLabel, subjectColor }) => {
  const content = useQuestionStore((s) => (groupKey ? s.getQuestionGroupContent(groupKey) : undefined));
  const [collapsed, setCollapsed] = useState(false);

  if (!content || (!content.contentText && content.imageIds.length === 0)) {
    return (
      <div className="dk-attachment dk-attachment-empty">
        <span className="dk-attachment-clip" style={{ background: subjectColor }}>
          <Paperclip size={13} aria-hidden="true" />
          附件・{rangeLabel}
        </span>
        <p>此題組尚無內容，請確認題庫已正確載入題組資料。</p>
      </div>
    );
  }

  return (
    <div className="dk-attachment">
      <button
        type="button"
        className="dk-attachment-head"
        onClick={() => setCollapsed((v) => !v)}
        aria-expanded={!collapsed}
      >
        <span className="dk-attachment-clip" style={{ background: subjectColor }}>
          <Paperclip size={13} aria-hidden="true" />
          附件・{rangeLabel}
        </span>
        <span className="dk-attachment-toggle">
          {collapsed ? '展開' : '收合'}
          <ChevronDown size={16} className={collapsed ? '' : 'open'} aria-hidden="true" />
        </span>
      </button>
      {!collapsed && (
        <div className="dk-attachment-body">
          {content.contentText && (
            <div className="dk-attachment-text">
              <RichText text={content.contentText} />
            </div>
          )}
          {content.imageIds.map((id, index) => (
            <GroupImage key={id} imageId={id} index={index} />
          ))}
        </div>
      )}
    </div>
  );
};

/** 批改邊註（規格 §5、§8.2）：紅筆豎線＋標籤字，解析／回饋原地出現不跳版 */
export const MarginNote: React.FC<{
  title: string;
  tone?: 'redpen' | 'pass' | 'ink';
  children: React.ReactNode;
}> = ({ title, tone = 'redpen', children }) => (
  <div className={`dk-margin-note tone-${tone}`} role="status">
    <span className="label-tag dk-margin-note-title">{title}</span>
    <div className="dk-margin-note-body">{children}</div>
  </div>
);
