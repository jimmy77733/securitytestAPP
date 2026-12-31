import React from 'react';
import { parseRichText } from '@/utils/richText';
import './RichText.css';

/**
 * 題目／選項／解析文字渲染：
 * - ```lang ... ``` 圍欄 → 深墨程式區塊（行號、可橫向捲動、右緣漸層提示，規格 §8.4）
 * - 以 | 分隔的連續文字行（表格）→ 等寬區塊，同樣可橫捲＋漸層提示
 * - 其餘一般文字保留換行（pre-wrap）
 * 不解析 HTML，文字一律以純文字輸出，避免題庫內容注入標記。
 */

interface RichTextProps {
  text: string;
  className?: string;
}

const CodeBlock: React.FC<{ lang: string; text: string }> = ({ lang, text }) => {
  const lines = text.split('\n');
  return (
    <span className="rich-text-code-wrap">
      <span className="rich-text-code-head">
        <span className="rich-text-code-lang">{lang || 'code'}</span>
        <span className="rich-text-scroll-hint" aria-hidden="true">可左右捲動 →</span>
      </span>
      <span className="rich-text-code-scroll">
        <pre className="rich-text-code" tabIndex={0} aria-label="程式碼，可左右捲動">
          <code>
            {lines.map((line, i) => (
              <span key={i} className="rich-text-code-line">
                <span className="rich-text-line-no" aria-hidden="true">{i + 1}</span>
                <span className="rich-text-line-text">{line === '' ? ' ' : line}</span>
              </span>
            ))}
          </code>
        </pre>
      </span>
    </span>
  );
};

export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  const blocks = parseRichText(text ?? '');
  if (blocks.length === 0) return null;
  return (
    <span className={`rich-text ${className}`.trim()}>
      {blocks.map((block, index) => {
        if (block.kind === 'code') {
          return <CodeBlock key={index} lang={block.lang} text={block.text} />;
        }
        if (block.kind === 'table') {
          return (
            <span key={index} className="rich-text-table-wrap">
              <pre className="rich-text-table" tabIndex={0} aria-label="表格，可左右捲動">
                {block.text}
              </pre>
            </span>
          );
        }
        return (
          <span key={index} className="rich-text-plain">
            {block.text}
          </span>
        );
      })}
    </span>
  );
};
