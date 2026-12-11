// Compares the text of two versions of a corrigé (Drive read_file_content output saved to files), ignoring
// layout: Markdown marks, escapes, spaces and line breaks (Drive's export glues paragraphs inside table cells).
// Every word of the old version must be found, in order, in the new one; any new text other than the
// layout labels is reported too. Exit code 1 on a difference.
// Usage: node pipeline/tools/corrige-compare.mjs old.md new.md
import { readFileSync } from 'node:fs';

// Words the layout may add (header table labels).
const LAYOUT = ['Sources', 'Source', 'Statut', 'Légende'];

/** Text without layout: no Markdown marks, escapes, entities or spacing. */
export function flat(md) {
  return md
    .replace(/&#10;/g, '\n')
    .replace(/^\s*\|?(\s*:?-+:?\s*\|)+\s*$/gm, ' ')
    .replace(/^\s*([-*+]|\d+\\?[.)])\s+/gm, ' ')
    // An ordered list inside a box (table cell) is exported glued to the text before it: "peut :1\.  exiger".
    .replace(/(?<=[:;.])\d+\\[.)]\s+/g, ' ')
    .replace(/[\\*#|`_]/g, '')
    .replace(/[\s  ]+/g, '');
}

/** Words of the old text (punctuation-only tokens dropped), each without spacing. */
export function words(md) {
  return md
    .replace(/&#10;/g, '\n')
    .replace(/^\s*\|?(\s*:?-+:?\s*\|)+\s*$/gm, ' ')
    .replace(/^\s*([-*+]|\d+\\?[.)])\s+/gm, ' ')
    .replace(/[\\*#|`_]/g, ' ')
    .split(/[\s  ]+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
}

/** Finds each old word in order in the new flat text; returns missing words and uncovered new text. */
export function compare(oldMd, newMd) {
  const target = flat(newMd);
  const covered = new Uint8Array(target.length);
  const ws = words(oldMd);
  const missing = [];
  let pos = 0;
  ws.forEach((w, i) => {
    const at = target.indexOf(w, pos);
    if (at < 0 || at - pos > 80) {
      missing.push(`« ${w} » (mot ${i + 1} : …${ws.slice(Math.max(0, i - 4), i + 5).join(' ')}…)`);
      return;
    }
    covered.fill(1, at, at + w.length);
    pos = at + w.length;
  });
  const extra = [];
  let run = '';
  for (let k = 0; k <= target.length; k++) {
    if (k < target.length && !covered[k]) run += target[k];
    else if (run) {
      let rest = run;
      for (const l of LAYOUT) rest = rest.replace(l, '');
      if (/[\p{L}\p{N}]/u.test(rest)) extra.push(run);
      run = '';
    }
  }
  return { count: ws.length, missing, extra };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { count, missing, extra } = compare(readFileSync(process.argv[2], 'utf8'), readFileSync(process.argv[3], 'utf8'));
  console.log(`${count} mots dans l'ancienne version`);
  if (missing.length) console.log(`✗ ${missing.length} mot(s) manquant(s) ou déplacé(s) :\n  ${missing.join('\n  ')}`);
  if (extra.length) console.log(`✗ texte en plus : ${extra.map((e) => `« ${e} »`).join(' ')}`);
  if (!missing.length && !extra.length) console.log('✓ texte identique (hors mise en page)');
  process.exit(missing.length || extra.length ? 1 : 0);
}
