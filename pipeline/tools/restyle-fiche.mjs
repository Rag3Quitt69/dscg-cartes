// Applies the app's fiche style (fiche-style.mjs) to existing fiches, in place. Only the <style id="fiche-refresh">
// block changes: the content is untouched. Usage: node tools/restyle-fiche.mjs ../fiches/ue1-ch01.html [...]
import fs from 'node:fs';
import { restyle } from './fiche-style.mjs';

for (const file of process.argv.slice(2)) {
  const before = fs.readFileSync(file, 'utf8');
  const after = restyle(before);
  if (after !== before) fs.writeFileSync(file, after);
}
