// "Official Gallup" form in the student cabinet: top-5, PDF/photo upload or link.
import { signedUrls, supabase, type GallupReportRow } from '@/lib/supabase';
import { parseTop5 } from '@/lib/strengths/parse';
import { esc } from '@/lib/views';

const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;

export function gallupFormHtml(): string {
  return `<form class="card grid gap-5 p-6 sm:p-7 lg:grid-cols-2" data-gallup-form novalidate>
    <div class="space-y-4">
      <p class="text-sm text-muted">Если ты проходил официальный CliftonStrengths, добавь топ-5 и отчёт. Его увидят учитель и career developer.</p>
      <div data-gallup-current></div>
    </div>
    <div class="space-y-4">
      <label class="block"><span class="text-sm font-semibold">Топ-5 из отчёта</span>
        <input type="text" class="field mt-2" maxlength="300" placeholder="Strategic, Learner, Achiever, Focus, Input" data-g-top5 />
        <span class="mt-1.5 block text-xs text-muted" data-g-hint>Названия на английском, через запятую — как в отчёте.</span></label>
      <label class="block"><span class="text-sm font-semibold">PDF-отчёт или фото</span>
        <input type="file" accept="application/pdf,image/jpeg,image/png" class="mt-2 block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-paper file:px-4 file:py-2 file:font-semibold file:text-ink hover:file:bg-line" data-g-file /></label>
      <label class="block"><span class="text-sm font-semibold">…или ссылка на отчёт</span>
        <input type="url" class="field mt-2" placeholder="https://drive.google.com/…" data-g-url /></label>
      <button type="submit" class="btn btn-primary" data-g-submit>Сохранить</button>
      <div data-g-status role="status"></div>
    </div></form>`;
}

export async function mountGallupForm(root: HTMLElement, email: string): Promise<void> {
  root.innerHTML = gallupFormHtml();
  let row: GallupReportRow | null = null;

  const status = (kind: 'ok' | 'bad' | 'info', text: string) => {
    const c = { ok: 'bg-strat-soft text-ok', bad: 'bg-infl-soft text-bad', info: 'bg-paper text-ink' }[kind];
    $('[data-g-status]', root).innerHTML = `<p class="rounded-xl px-4 py-3 text-sm ${c}">${esc(text)}</p>`;
  };

  const render = async () => {
    const { data } = await supabase().from('gallup_reports').select('email, top5, report_url, file_path, dls_url, updated_at').eq('email', email).maybeSingle();
    row = (data as GallupReportRow | null) ?? null;
    const parts: string[] = [];
    if (row?.top5?.length) {
      parts.push(`<div class="flex flex-wrap gap-1.5">${row.top5.map((n, i) => `<span class="rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-semibold text-brand">${i + 1}. ${esc(n)}</span>`).join('')}</div>`);
      $<HTMLInputElement>('[data-g-top5]', root).value = row.top5.join(', ');
    }
    const links: string[] = [];
    if (row?.file_path) {
      const url = (await signedUrls('gallup-reports', [row.file_path])).get(row.file_path);
      if (url) links.push(`<a class="btn btn-ghost px-4 py-2 text-sm" href="${esc(url)}" target="_blank" rel="noopener">Мой файл ↗</a>`);
    }
    if (row?.report_url) {
      links.push(`<a class="btn btn-ghost px-4 py-2 text-sm" href="${esc(row.report_url)}" target="_blank" rel="noopener noreferrer">Отчёт по ссылке ↗</a>`);
      $<HTMLInputElement>('[data-g-url]', root).value = row.report_url;
    }
    if (row?.dls_url) links.push(`<a class="btn btn-ghost px-4 py-2 text-sm" href="${esc(row.dls_url)}" target="_blank" rel="noopener noreferrer">Отчёт из базы школы ↗</a>`);
    if (links.length) parts.push(`<div class="flex flex-wrap gap-2">${links.join('')}</div>`);
    $('[data-gallup-current]', root).innerHTML = parts.join('') || '<p class="rounded-xl bg-paper px-4 py-3 text-sm text-muted">Пока ничего не добавлено.</p>';
  };

  const input = $<HTMLInputElement>('[data-g-top5]', root);
  input.addEventListener('input', () => {
    const { matched, unmatched } = parseTop5(input.value);
    $('[data-g-hint]', root).innerHTML = matched.length
      ? `Распознано ${matched.length} из 5: <b class="text-ink">${matched.map(esc).join(', ')}</b>${unmatched.length ? ` · <span class="text-bad">не распознано: ${unmatched.map(esc).join(', ')}</span>` : ''}`
      : 'Названия на английском, через запятую — как в отчёте.';
  });

  $<HTMLFormElement>('[data-gallup-form]', root).addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $<HTMLButtonElement>('[data-g-submit]', root);
    const raw = input.value.trim();
    const { matched } = parseTop5(raw);
    if (raw && matched.length !== 5) return status('bad', 'Нужно ровно 5 тем из отчёта — или оставь поле пустым.');
    const url = $<HTMLInputElement>('[data-g-url]', root).value.trim();
    if (url && !/^https?:\/\/\S+$/.test(url)) return status('bad', 'Ссылка должна начинаться с https://');
    const file = $<HTMLInputElement>('[data-g-file]', root).files?.[0];
    if (file && file.size > 10 * 1024 * 1024) return status('bad', 'Файл больше 10 МБ.');
    if (!raw && !url && !file && !row) return status('bad', 'Добавь топ-5, файл или ссылку.');

    btn.disabled = true;
    status('info', 'Сохраняем…');
    let filePath = row?.file_path ?? null;
    if (file) {
      const ext = file.type === 'application/pdf' ? 'pdf' : file.type === 'image/png' ? 'png' : 'jpg';
      filePath = `${email}/gallup-report.${ext}`;
      const up = await supabase().storage.from('gallup-reports').upload(filePath, file, { upsert: true, contentType: file.type });
      if (up.error) {
        btn.disabled = false;
        return status('bad', `Не удалось загрузить файл: ${up.error.message}`);
      }
    }
    const { error } = await supabase().from('gallup_reports').upsert(
      { email, top5: matched.length === 5 ? matched : null, report_url: url || null, file_path: filePath },
      { onConflict: 'email' },
    );
    btn.disabled = false;
    if (error) return status('bad', `Не удалось сохранить: ${error.message}`);
    status('ok', 'Сохранено. Спасибо!');
    $<HTMLInputElement>('[data-g-file]', root).value = '';
    await render();
  });

  await render();
}
