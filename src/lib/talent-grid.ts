// Gallup-style "34 talents" grid: four domain columns, each split into two
// sub-columns in alphabetical (column-major) order. With a ranking, every cell
// shows its rank and the top N are filled with the domain colour.
// Pure string renderer — used by Astro pages and client-side views alike.
import { DOMAINS, themesOf, type DomainId, type Theme } from './strengths/themes.ts';
import { DOMAIN_TEXT, TALENT_SHORT, talentSlug, tri } from '../data/talents/short.ts';

export interface GridOptions {
  /** Full or partial ranking, best first (theme names) */
  ranking?: readonly string[] | null;
  /** How many top ranks to fill with colour (default 10) */
  highlight?: number;
  /** Link cells to /talents/<slug> (default true) */
  link?: boolean;
  /** Show the localized label under each name (encyclopedia mode) */
  labels?: boolean;
}

export interface DomainColumn {
  domain: DomainId;
  title: string;
  left: Theme[];
  right: Theme[];
}

/** Domains with their talents split into two alphabetical sub-columns. */
export function domainColumns(): DomainColumn[] {
  return DOMAINS.map((d) => {
    const themes = [...themesOf(d.id)].sort((a, b) => a.name.localeCompare(b.name, 'en'));
    const half = Math.ceil(themes.length / 2);
    return { domain: d.id, title: DOMAIN_TEXT[d.id].title, left: themes.slice(0, half), right: themes.slice(half) };
  });
}

export function talentGridHtml(opts: GridOptions = {}): string {
  const { ranking, highlight = 10, link = true, labels = false } = opts;
  const rankOf = new Map((ranking ?? []).map((t, i) => [t, i + 1]));
  const ranked = rankOf.size > 0;
  let n = 0;

  const cell = (t: Theme): string => {
    const rank = rankOf.get(t.name);
    const top = rank !== undefined && rank <= highlight;
    const tag = link ? 'a' : 'div';
    const href = link ? ` href="/talents/${talentSlug(t.name)}"` : '';
    const short = TALENT_SHORT[t.name];
    const title = `${t.name}${rank ? ` — ${rank}` : ''}`;
    return `<${tag}${href} class="tg-cell${top ? ' is-top' : ''}${ranked && !top ? ' is-rest' : ''}" style="--i:${n++}" title="${title}">
      ${ranked ? `<span class="tg-rank">${rank ?? '—'}</span>` : ''}
      <span class="tg-name">${t.name}</span>
      ${labels && short ? `<span class="tg-label">${tri({ ru: short.ru.label, kk: short.kk.label, en: short.en.label })}</span>` : ''}
    </${tag}>`;
  };

  const cols = domainColumns().map((c) => `<section class="tg-domain d-${c.domain}" aria-label="${c.title}">
      <h3 class="tg-head">${c.title}</h3>
      <div class="tg-cols">
        <div class="tg-col">${c.left.map(cell).join('')}</div>
        <div class="tg-col">${c.right.map(cell).join('')}</div>
      </div>
    </section>`).join('');

  return `<div class="tg${ranked ? ' tg-ranked' : ''}">${cols}</div>`;
}

/** How many of the top-N talents fall into each domain. */
export function domainCounts(ranking: readonly string[], top = 10): Record<DomainId, number> {
  const out: Record<DomainId, number> = { executing: 0, influencing: 0, relationship: 0, strategic: 0 };
  const set = new Set(ranking.slice(0, top));
  for (const d of DOMAINS) for (const t of themesOf(d.id)) if (set.has(t.name)) out[d.id]++;
  return out;
}
