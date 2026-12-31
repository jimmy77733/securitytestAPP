import React from 'react';
import { parseRichText } from '@/utils/richText';
import './RichText.css';

/**
 * 題目／選項／解析文字渲染：
 * - ```lang ... ``` 圍欄 → 等寬程式區塊（保留縮排、可橫向捲動）
 * - 以 | 分隔的連續文字行（表格）→ 等寬區塊，欄位不擠壓變形
 * - 其餘一般文字保留換行（pre-wrap）
 * 不解析 HTML，文字一律以純文字輸出，避免題庫內容注入標記。
 */

interface RichTextProps {
  text: string;
  className?: string;
}

export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  const blocks = parseRichText(text ?? '');
  if (blocks.length === 0) return null;
  return (
    <span className={`rich-text ${className}`.trim()}>
      {blocks.map((block, index) => {
        if (block.kind === 'code') {
          return (
            <span key={index} className="rich-text-code-wrap">
              {block.lang && <span className="rich-text-code-lang">{block.lang}</span>}
              <pre className="rich-text-code">
                <code>{block.text}</code>
              </pre>
            </span>
          );
        }
        if (block.kind === 'table') {
          return (
            <pre key={index} className="rich-text-table">
              {block.text}
            </pre>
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
