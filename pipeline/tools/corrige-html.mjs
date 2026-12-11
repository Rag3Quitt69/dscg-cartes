// Turns a corrigé, as Drive's read_file_content returns it (Markdown-like text), into the modern HTML layout of
// docs/MODELE-CORRIGE.md ("Mise en page"), with inline styles that Google Docs keeps when it imports HTML.
// Presentation only: every word of the source is kept, in the same order. Check with corrige-compare.mjs.
// Usage: node pipeline/tools/corrige-html.mjs source.md > corrige.html
// No course or corrigé content lives in this file: it only knows the template's headings and labels.
import { readFileSync } from 'node:fs';

export const C = {
  ink: '#1F2937', title: '#0F172A', muted: '#6B7280', line: '#E3E8EF', wash: '#F5F7FA', head: '#F1F4F8',
  accent: '#2563EB', ok: '#1E7F4F', warn: '#B45309', prof: '#1E7F4F', hors: '#7C3AED',
  methode: ['#EAF2FF', '#2563EB'], etape: ['#F7F8FA', '#94A3B8'], conclusion: ['#ECFDF3', '#16A34A'],
  attention: ['#FFF7ED', '#EA580C'], retenir: ['#F3F0FF', '#7C3AED'],
};
const FONT = 'font-family:Arial,Helvetica,sans-serif';
const MONO = "font-family:'Roboto Mono','Courier New',monospace";
const P = `margin:0 0 8pt 0;line-height:1.4;font-size:11pt;color:${C.ink}`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Inline Markdown (as exported by Drive) to HTML: escapes, **bold**, *italic*, [Prof] and (hors cours) tags. */
export function inline(src) {
  // Table cells are escaped twice by Drive: "1\\\\." is a plain "1.".
  let s = src.replace(/\\\\(?=[.\-+#!()])/g, '\\').replace(/\\\*/g, '\u0001'); // escaped asterisks (bold inside table cells)
  s = s.replace(/\\([\[\]<>_#\-+.!()`|~=])/g, '$1');
  s = esc(s);
  s = s.replace(/\u0001\u0001(.+?)\u0001\u0001/g, '**$1**').replace(/\u0001/g, '*');
  s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  s = s.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<i>$2</i>');
  s = s.replace(/\[Prof\]/g, `<span style="color:${C.prof};font-weight:bold;font-size:9pt">[Prof]</span>`);
  s = s.replace(/\(hors cours\)/g, `<span style="color:${C.hors};font-weight:bold;font-size:9pt">(hors cours)</span>`);
  s = s.replace(/(^|<b>|>\s?)Attention(\s?:)/g, `$1<span style="color:${C.attention[1]};font-weight:bold">Attention</span>$2`);
  return s;
}

// ---------- Parsing into blocks ----------

const TABLE_SEP = /^\|(\s*:?-+:?\s*\|)+\s*$/;
const DIAGRAM = /[│└┘┌┐├┤┬┴┼─▶◀▼▲►◄→←↓↑═║]/;
// Only frame characters start a diagram: a sentence with an arrow ("60 % > 50 % → contrôle") stays prose.
const FRAME = /[│└┘┌┐├┤┬┴┼─▶◀▼▲►◄═║]/;

export function parse(md) {
  const lines = md.replace(/\r/g, '').split('\n');
  const blocks = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const pre = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) pre.push(lines[i]);
      blocks.push({ t: 'pre', lines: pre });
      continue;
    }
    // Drive marks an empty paragraph of the document with a line of spaces; an empty line only separates paragraphs.
    if (!line.trim()) { if (line.length) blocks.push({ t: 'spacer' }); continue; }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) { blocks.push({ t: 'h', level: h[1].length, text: h[2].replace(/^\*\*(.*)\*\*$/, '$1') }); continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { blocks.push({ t: 'hr' }); continue; }
    if (/^\s*\|/.test(line)) {
      const rows = [];
      for (; i < lines.length && /^\s*\|/.test(lines[i]); i++) {
        if (TABLE_SEP.test(lines[i].trim())) continue;
        const cells = lines[i].trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
        rows.push(cells);
      }
      i--;
      // Drive exports an empty header row, then the real (bold) one.
      if (rows.length && rows[0].every((c) => !c)) rows.shift();
      blocks.push({ t: 'table', rows });
      continue;
    }
    const li = /^(\s*)([-*]|\d+[.)])\s+(.*)$/.exec(line);
    if (li) {
      const items = [];
      for (; i < lines.length; i++) {
        const m = /^(\s*)([-*]|\d+[.)])\s+(.*)$/.exec(lines[i]);
        if (!m) break;
        items.push({ level: Math.max(0, Math.floor((m[1].length - 2) / 2)), ordered: /\d/.test(m[2]), text: m[3] });
      }
      i--;
      blocks.push({ t: 'list', items });
      continue;
    }
    // A bold-labelled sentence with arrows ("**Conclusion.** A → B") is prose, not a diagram.
    // A text diagram starts on a line with box-drawing characters or arrows, or on an indented line (Drive keeps
    // the diagram's leading spaces; list items are not indented that way).
    const CONT = (l) =>
      l !== undefined && !!l.trim() && !/^\s*([-*]|\d+[.)])\s+/.test(l) && !/^\*\*/.test(l) &&
      (DIAGRAM.test(l) || /^\s+\S/.test(l) || /^\s*\\?\[/.test(l));
    if ((FRAME.test(line) || /^\s+\S/.test(line)) && CONT(line)) {
      const pre = [];
      while (blocks.length && blocks[blocks.length - 1].t === 'p' && CONT(blocks[blocks.length - 1].text)) pre.unshift(blocks.pop().text);
      // Drive separates the diagram's lines by empty lines; a line of spaces inside it is an empty diagram line.
      const spacer = (k) => lines[k] !== undefined && lines[k].length > 0 && !lines[k].trim() &&
        (CONT(lines[k + 1]) || (lines[k + 1] === '' && CONT(lines[k + 2])));
      for (; i < lines.length; i++) {
        if (CONT(lines[i])) { pre.push(lines[i]); continue; }
        if (lines[i] === '' && (CONT(lines[i + 1]) || spacer(i + 1))) continue;
        if (spacer(i)) { pre.push(''); continue; }
        break;
      }
      i--;
      blocks.push({ t: 'pre', lines: pre });
      continue;
    }
    blocks.push({ t: 'p', text: line });
  }
  return blocks;
}

// ---------- Rendering ----------

function box([bg, bar], inner) {
  return (
    `<table style="border-collapse:collapse;width:100%;margin:6pt 0 10pt 0"><tr>` +
    `<td width="5" style="width:4pt;background-color:${bar};border:none;padding:0;font-size:1pt">&nbsp;</td>` +
    `<td style="background-color:${bg};border:none;padding:8pt 12pt">${inner}</td></tr></table>\n`
  );
}

function list(items) {
  let out = '';
  const stack = [];
  for (const it of items) {
    while (stack.length > it.level + 1) out += `</li></${stack.pop()}>`;
    if (stack.length === it.level + 1) out += '</li>';
    while (stack.length < it.level + 1) {
      const tag = it.ordered ? 'ol' : 'ul';
      out += `<${tag} style="margin:2pt 0 8pt 0;padding-left:18pt">`;
      stack.push(tag);
    }
    out += `<li style="margin:0 0 4pt 0;line-height:1.4;font-size:11pt;color:${C.ink}">${inline(it.text)}`;
  }
  while (stack.length) out += `</li></${stack.pop()}>`;
  return out + '\n';
}

const NUM = /^[−\-+–]?\s*\(?[\d\s  ,.]+\)?\s*(€|K€|k€|M€|%|ans?)?$/;
const isNum = (cell) => NUM.test(cell.replace(/\\?\*/g, '').trim()) && /\d/.test(cell);

function table(rows) {
  const cell = (c, head, right) =>
    `<td style="border:1pt solid ${C.line};padding:5pt 8pt;vertical-align:top;font-size:10.5pt;color:${C.ink};` +
    `${head ? `background-color:${C.head};font-weight:bold;color:#334155;` : ''}text-align:${right ? 'right' : 'left'}">` +
    `${inline(c) || '&nbsp;'}</td>`;
  const body = rows
    .map((r, i) => `<tr>${r.map((c, j) => cell(c, i === 0, j > 0 && (i === 0 ? false : isNum(c)))).join('')}</tr>`)
    .join('');
  return `<table style="border-collapse:collapse;width:100%;margin:6pt 0 12pt 0">${body}</table>\n`;
}

function pre(lines) {
  const html = lines.map((l) => esc(l.replace(/\\([\[\]<>_#\-+.!()`|~=*])/g, '$1')).replace(/ /g, '&nbsp;')).join('<br>');
  return `<p style="${MONO};font-size:10pt;line-height:1.2;margin:6pt 0 12pt 0;color:${C.ink}">${html}</p>\n`;
}

// A calculation: short line with an operator and numbers, not a sentence-led label.
const isCalc = (t) => !/^\*\*/.test(t) && t.length < 160 && /\d/.test(t) && /[=×÷]|\d\s*[−+\/]\s*\d|[<>]\s*\d/.test(t) && !/[.;]\s+[A-ZÉÀ][a-zé]/.test(t.replace(/\d[.,]\d/g, ''));
const para = (t, extra = '') => `<p style="${P}${extra}">${inline(t)}</p>\n`;
const calc = (t) => `<p style="${P};${MONO};font-size:10.5pt;margin-left:12pt">${inline(t)}</p>\n`;

const LABEL = /^\*\*(Étape\s*\d+|Conclusion|Vérification|Données utiles|Problème de droit|Règles de droit|Application|Réponse attendue|Vocabulaire|Explication|Pièges|Résultat|Calcul|Analyse|Réponse)\b[^*]*\*\*/;
const boxKind = (label) =>
  /^\*\*Conclusion/.test(label) ? 'conclusion' : /^\*\*(Étape|Vérification)/.test(label) ? 'etape' : null;

/** Colours the label of a block ("Étape 1 – …") in the accent, keeps the rest. */
function labelled(text, color) {
  const m = /^\*\*(.+?)\*\*(.*)$/.exec(text);
  if (!m) return inline(text);
  return `<b style="color:${color}">${inline(m[1])}</b>${inline(m[2])}`;
}

export function render(md) {
  const blocks = parse(md);
  let out = '';
  let section = null; // current h2 (lowercase)
  let inHeader = true;
  let afterH2 = false;
  let open = null; // { kind, inner }
  const close = () => {
    if (open) out += box(C[open.kind], open.inner);
    open = null;
  };
  const header = [];
  const flushHeader = () => {
    if (!header.length) return;
    const row = (k, v) =>
      `<tr><td style="background-color:${C.wash};border:1pt solid ${C.line};padding:6pt 10pt;width:18%;vertical-align:top;font-weight:bold;color:#475569;font-size:10pt">${k}</td>` +
      `<td style="background-color:${C.wash};border:1pt solid ${C.line};padding:6pt 10pt;vertical-align:top;font-size:10pt;color:${C.ink}">${v}</td></tr>`;
    out += `<table style="border-collapse:collapse;width:100%;margin:0 0 14pt 0">${header.map(([k, v]) => row(k, v)).join('')}</table>\n`;
    header.length = 0;
  };

  for (const b of blocks) {
    if (b.t === 'h') {
      close();
      if (b.level === 1) {
        out += `<h1 style="${FONT};font-size:20pt;font-weight:bold;color:${C.title};margin:0 0 4pt 0">${inline(b.text)}</h1>\n`;
        continue;
      }
      if (inHeader) { flushHeader(); inHeader = false; }
      if (b.level === 2) {
        section = b.text.toLowerCase();
        const exo = /^exercice/i.test(b.text);
        out += `<h2 style="${FONT};font-size:15pt;font-weight:bold;color:${exo ? C.accent : C.title};margin:20pt 0 6pt 0">${inline(b.text)}</h2>\n`;
        afterH2 = true;
      } else {
        // Google Docs merges an imported <hr> into the next heading: an empty paragraph separates questions instead.
        if (!afterH2 && b.level === 3) out += `<p style="margin:0;font-size:6pt">&nbsp;</p>\n`;
        out += `<h${b.level} style="${FONT};font-size:${b.level === 3 ? 12.5 : 11.5}pt;font-weight:bold;color:${b.level === 3 ? C.accent : C.title};margin:14pt 0 6pt 0">${inline(b.text)}</h${b.level}>\n`;
        afterH2 = false;
      }
      continue;
    }
    if (inHeader) {
      if (b.t === 'spacer') continue;
      if (b.t === 'p') {
        const t = b.text.trim();
        let m;
        if (/^\*\*DSCG\b.*\*\*$/.test(t)) {
          out += `<p style="${FONT};font-size:10pt;color:${C.muted};margin:0 0 14pt 0;letter-spacing:0.5pt">${inline(t.slice(2, -2))}</p>\n`;
        } else if ((m = /^(Sources?|Statut|Légende)\s*:\s*(.*)$/.exec(t))) {
          let v = inline(m[2]);
          if (m[1] === 'Statut') {
            const color = /valider|sans correction/i.test(m[2]) ? C.warn : C.ok;
            v = `<span style="color:${color};font-weight:bold">${v}</span>`;
          }
          header.push([m[1], v]);
        } else if (/^\*?\\?\[Prof\\?\]\s*=/.test(t)) {
          header.push(['Légende', inline(t)]);
        } else {
          flushHeader();
          out += para(t);
        }
        continue;
      }
    }

    const sectionKind = section === 'méthode' ? 'methode' : section === 'à retenir' ? 'retenir' : null;
    if (sectionKind) {
      // The whole section sits in one colored box.
      // A table stands on its own: do not open (then close) an empty box before it.
      if (b.t === 'table') { close(); out += table(b.rows); continue; }
      if (!open) open = { kind: sectionKind, inner: '' };
      if (b.t === 'spacer') continue;
      open.inner += b.t === 'list' ? list(b.items) : b.t === 'pre' ? pre(b.lines) : b.t === 'p' ? para(b.text) : '';
      continue;
    }

    if (b.t === 'spacer' || b.t === 'hr') { close(); continue; }
    if (b.t === 'table') { close(); out += table(b.rows); continue; }
    if (b.t === 'pre') { close(); out += pre(b.lines); continue; }
    if (b.t === 'list') {
      if (open) open.inner += list(b.items);
      else out += list(b.items);
      continue;
    }
    // Paragraph
    const t = b.text;
    if (/^(\*\*)?Attention\b/.test(t) && section !== 'points à vérifier') {
      close();
      out += box(C.attention, para(t, ';margin:0'));
      continue;
    }
    if (LABEL.test(t) && !/^\*\*Résultat/.test(t)) {
      close();
      const kind = boxKind(t);
      const color = kind === 'conclusion' ? C.conclusion[1] : C.accent;
      const html = `<p style="${P}">${labelled(t, color)}</p>\n`;
      if (kind) open = { kind, inner: html };
      else out += html;
      continue;
    }
    const html = isCalc(t) ? calc(t) : para(t);
    if (open) open.inner += html;
    else out += html;
  }
  close();
  flushHeader();
  return (
    `<!DOCTYPE html><html><head><meta charset="utf-8"></head>` +
    `<body style="${FONT};font-size:11pt;line-height:1.4;color:${C.ink}">\n${out}</body></html>\n`
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.stdout.write(render(readFileSync(process.argv[2], 'utf8')));
}
