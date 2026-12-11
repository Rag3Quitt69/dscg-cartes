// The app's visual style for the fiches (system type, soft rounded cards, light shadows, pill tags),
// added as one <style id="fiche-refresh"> block after the fiche's own CSS. It only overrides presentation:
// the fiche's colors (--s0…--s5, --h/--hs, light and dark) and its content stay as they are.
// Used by fiche-from-outline.mjs and by restyle-fiche.mjs (pipeline fiches and existing files).

export const REFRESH_CSS = `<style id="fiche-refresh">
:root{
  --display:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",system-ui,sans-serif;
  --body:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif;
  --mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  --r-sm:10px; --r-md:14px; --r-lg:20px;
  --sh1:0 1px 2px color-mix(in srgb,var(--ink) 6%,transparent);
}
body{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.wrap{gap:32px}
h1{font-weight:700;font-size:clamp(30px,6vw,46px);line-height:1.08;letter-spacing:-.025em}
.eyebrow{font-family:var(--body);font-weight:600;font-size:12px;letter-spacing:.06em}
.lede{font-size:17px}

/* Cards and surfaces: rounded, thin border, very light shadow */
.card,.tile,.tw,.path a,.method,.flow,.jrnl,.compare{border-radius:var(--r-md);box-shadow:var(--sh1)}
.card h3,.tile h3,caption,.flow figcaption{font-family:var(--body);font-weight:650;letter-spacing:-.01em}
.card h3{font-size:19px}
.card>header{padding:16px 18px 0}
.q{font-weight:600}
.zone{padding:16px 18px}
.zone h4,thead th,.fn{font-family:var(--body);font-weight:600;letter-spacing:.05em}
.path b,.method b{font-family:var(--body);font-weight:650}

/* Section headings with a soft numbered dot, as in the app's principles */
.stage{gap:16px}
.stage>h2{font-weight:700;letter-spacing:-.02em}
.stage>h2 .n{width:36px;height:36px;font-size:17px;font-family:var(--body);font-weight:700;background:var(--hs);color:var(--h)}

/* Tags, chips, article references */
.tag{font-family:var(--body);font-weight:600;letter-spacing:.05em;border-radius:999px;padding:2px 8px}
.art,.fchip{font-family:var(--body);font-weight:500;border-radius:999px;padding:1px 8px}
.core{font-family:var(--body);font-weight:600;letter-spacing:.05em;border-radius:999px;padding:1px 8px}
.chip{font-weight:600}
.memo b{font-family:var(--body);font-weight:700}

/* Tables: airy cells */
th,td{padding:10px 14px}
caption{padding:14px 16px 10px}

/* Test-mode button: an accent pill */
/* Callouts as soft colored blocks: Attention (red-orange), Mémo (theme color), example and principle boxes */
.trap,.memo{margin:8px 12px;padding:12px 14px;border-radius:var(--r-sm);border-top:0!important}
.trap{background:color-mix(in srgb,var(--nuls) 70%,var(--surface))}
.memo{background:color-mix(in srgb,var(--hs) 80%,var(--surface))}
.trap+.memo,.memo+.trap,.memo+.ex,.trap+.ex,.ex+.memo,.ex+.trap{margin-top:0}
.card.box>header{padding-bottom:6px}
.box .bbody{gap:10px}
.box .blist li::marker{color:var(--h)}

/* Tables: grey header row, numbers aligned */
thead th{background:var(--wash)}
td{font-variant-numeric:tabular-nums}
.tw,.jrnl{border-radius:var(--r-md)}

/* Article references as soft chips */
.art{border:0;background:var(--wash);border-radius:999px;padding:2px 9px}
.fchip{border-width:1px;border-radius:999px;padding:1px 9px}

/* "À réciter": round checkboxes in the section color */
.check li::before{border-radius:50%;width:16px;height:16px}

#toggle{font-family:var(--body);font-weight:600;padding:12px 20px;min-height:44px;box-shadow:0 4px 14px color-mix(in srgb,var(--ink) 18%,transparent)}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
@media print{.card,.tile,.tw,.path a,.method{box-shadow:none}}
</style>
`;

const BLOCK = /<style id="fiche-refresh">[\s\S]*?<\/style>\n?/g;

/** Drops any previous refresh block, then inserts the current one just before the fiche's body content. */
export function restyle(html) {
  const clean = html.replace(BLOCK, '');
  const at = clean.indexOf('<div class="wrap">');
  if (at < 0) throw new Error('fiche sans <div class="wrap"> : style non appliqué');
  return clean.slice(0, at) + REFRESH_CSS + clean.slice(at);
}

/** The template head without its refresh block (fiche-from-outline.mjs adds it back at the end). */
export const withoutRefresh = (html) => html.replace(BLOCK, '');
