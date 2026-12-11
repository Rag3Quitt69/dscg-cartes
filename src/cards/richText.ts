export interface Segment {
  text: string;
  bold: boolean;
}

/**
 * Splits card text on **bold** markers. Only bold is interpreted; everything else,
 * including line breaks, is kept as plain text. An unmatched ** stays literal.
 */
export function parseBold(text: string): Segment[] {
  const segments: Segment[] = [];
  const re = /\*\*(.+?)\*\*/gs;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) segments.push({ text: text.slice(last, m.index), bold: false });
    segments.push({ text: m[1] ?? '', bold: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last), bold: false });
  return segments;
}

export interface CasStep {
  label: string;
  text: string;
}

/**
 * Splits a case answer written as "**Label** : text" lines (Problème, Règle, Application, Conclusion)
 * into steps. Returns null when the answer does not follow that shape, so it renders as plain text.
 */
export function splitCasAnswer(text: string): CasStep[] | null {
  const lines = text.split('\n').filter((l) => l.trim() !== '');
  const steps: CasStep[] = [];
  for (const line of lines) {
    const m = /^\*\*([^*]+)\*\*\s*:\s*([\s\S]*)$/.exec(line.trim());
    if (!m) return null;
    const body = (m[2] ?? '').trim();
    steps.push({ label: (m[1] ?? '').trim(), text: body.charAt(0).toUpperCase() + body.slice(1) });
  }
  return steps.length >= 2 ? steps : null;
}

/** A case question: the facts, then the question asked (its last paragraph). */
export function splitCasQuestion(text: string): { facts: string; ask: string } | null {
  const at = text.lastIndexOf('\n\n');
  if (at < 0) return null;
  return { facts: text.slice(0, at).trim(), ask: text.slice(at + 2).trim() };
}

export type AnswerBlock =
  | { kind: 'text'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'steps'; items: { n: number; text: string }[] }
  | { kind: 'table'; rows: string[][] };

const BULLET = /^[-•]\s+(.*)$/;
const NUMBERED = /^(\d{1,2})[.)]\s+(.*)$/;
const isTableLine = (l: string) => l.includes('|') && l.split('|').filter((c) => c.trim()).length >= 2;
const tableCells = (l: string) => l.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim());

/**
 * Splits an answer into display blocks, without changing a character of its text: "- " or "• " lines become
 * a bullet list, consecutive "1. " lines a numbered list (numbers kept), consecutive lines with "|" columns
 * a table (a "---" separator line is dropped), anything else a paragraph. Blank lines are ignored.
 */
export function parseAnswer(text: string): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  const lines = text.split('\n').map((l) => l.trim());
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (!line) continue;
    const last = blocks[blocks.length - 1];
    const b = BULLET.exec(line);
    if (b) {
      if (last?.kind === 'bullets') last.items.push(b[1] ?? '');
      else blocks.push({ kind: 'bullets', items: [b[1] ?? ''] });
      continue;
    }
    const n = NUMBERED.exec(line);
    const next = NUMBERED.exec(lines[i + 1] ?? '');
    if (n && (last?.kind === 'steps' || next)) {
      const item = { n: Number(n[1]), text: n[2] ?? '' };
      if (last?.kind === 'steps') last.items.push(item);
      else blocks.push({ kind: 'steps', items: [item] });
      continue;
    }
    if (isTableLine(line) && (last?.kind === 'table' || isTableLine(lines[i + 1] ?? ''))) {
      if (/^\|?[\s:|-]+$/.test(line)) continue;
      if (last?.kind === 'table') last.rows.push(tableCells(line));
      else blocks.push({ kind: 'table', rows: [tableCells(line)] });
      continue;
    }
    blocks.push({ kind: 'text', text: line });
  }
  return blocks;
}

/** True for a cell that holds only a number or an amount (aligned right in tables). */
export function isNumericCell(cell: string): boolean {
  return /\d/.test(cell) && /^[−+-]?\s*[\d\s  ,.]+\s*(€|k€|K€|M€|%)?$/.test(cell.replace(/\*\*/g, '').trim());
}
