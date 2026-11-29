// Small, safe Markdown renderer for articles. Everything is escaped first;
// only a fixed set of constructs is turned into HTML, links must be http(s).
// Supported: # ## ### headings, paragraphs, - / * lists, 1. lists, > quotes,
// --- rules, **bold**, *italic*, `code`, [text](https://…).

const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

function inline(raw: string): string {
  let s = escapeHtml(raw);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return s;
}

export function renderMarkdown(src: string): string {
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  let para: string[] = [];
  let list: { tag: 'ul' | 'ol'; items: string[] } | null = null;
  let quote: string[] = [];

  const flushPara = () => { if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`); para = []; };
  const flushList = () => {
    if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`);
    list = null;
  };
  const flushQuote = () => { if (quote.length) out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`); quote = []; };
  const flushAll = () => { flushPara(); flushList(); flushQuote(); };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const t = line.trim();
    if (!t) { flushAll(); continue; }

    const h = /^(#{1,3})\s+(.+)$/.exec(t);
    if (h) {
      flushAll();
      const level = h[1]!.length + 1; // # → h2: the page title is the h1
      out.push(`<h${level}>${inline(h[2]!)}</h${level}>`);
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(t)) { flushAll(); out.push('<hr>'); continue; }

    const q = /^>\s?(.*)$/.exec(t);
    if (q) { flushPara(); flushList(); quote.push(q[1]!); continue; }

    const ul = /^[-*]\s+(.+)$/.exec(t);
    const ol = /^\d+[.)]\s+(.+)$/.exec(t);
    if (ul || ol) {
      flushPara(); flushQuote();
      const tag = ul ? 'ul' : 'ol';
      if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
      list.items.push((ul ?? ol)![1]!);
      continue;
    }

    if (list && /^\s{2,}/.test(rawLine)) { list.items[list.items.length - 1] += ` ${t}`; continue; }
    flushList(); flushQuote();
    para.push(t);
  }
  flushAll();
  return out.join('\n');
}

/** Plain text for previews and search. */
export function plainText(src: string): string {
  return src
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Reading time in minutes (≈180 words per minute for Russian text). */
export function readingMinutes(src: string): number {
  const words = plainText(src).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}
