/** 題目文字解析：程式碼圍欄、表格行、一般文字（渲染見 components/RichText.tsx） */

type Block =
  | { kind: 'code'; lang: string; text: string }
  | { kind: 'table'; text: string }
  | { kind: 'text'; text: string };

function isTableLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  // 至少兩個 |（或頭尾 |）才視為表格行，避免一般敘述中的單一 | 被誤判
  const pipes = trimmed.split('|').length - 1;
  return pipes >= 2;
}

export function parseRichText(input: string): Block[] {
  const blocks: Block[] = [];
  const lines = (input ?? '').replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  let textBuf: string[] = [];

  const flushText = () => {
    if (textBuf.length === 0) return;
    const text = textBuf.join('\n').replace(/^\n+|\n+$/g, '');
    if (text.trim() !== '') blocks.push({ kind: 'text', text });
    textBuf = [];
  };

  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^\s*```([\w+-]*)\s*$/);
    if (fence) {
      flushText();
      const lang = fence[1] || '';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // 跳過結尾圍欄（若檔案缺結尾圍欄，i 會超過長度，迴圈自然結束）
      blocks.push({ kind: 'code', lang, text: codeLines.join('\n') });
      continue;
    }
    if (isTableLine(line)) {
      // 連續表格行收成一塊；單行也照樣以等寬呈現，避免欄位擠在一起
      flushText();
      const tableLines: string[] = [];
      while (i < lines.length && isTableLine(lines[i])) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      blocks.push({ kind: 'table', text: tableLines.join('\n') });
      continue;
    }
    textBuf.push(line);
    i += 1;
  }
  flushText();
  return blocks;
}

