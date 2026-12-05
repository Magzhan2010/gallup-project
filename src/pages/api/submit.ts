import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { errorResponse, json, requireUser } from '@/lib/server/admin';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const { db } = await requireUser(request);
    const token = getSecret('TELEGRAM_BOT_TOKEN');
    const chatId = getSecret('TELEGRAM_CHAT_ID');
    if (!token || !chatId) return json({ ok: false, error: 'Уведомления не настроены.' }, 503);

    const { data: allowed, error } = await db.rpc('reserve_strengths_notification');
    if (error) return json({ ok: false, error: 'Не удалось проверить лимит уведомлений.' }, 503);
    if (!allowed) return json({ ok: false, error: 'Подожди минуту перед повторной отправкой.' }, 429);

    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: 'В DLS Compass отправлено уведомление о результате теста сильных сторон.' }),
        signal: AbortSignal.timeout(8000),
      });
      const data = await response.json() as { ok?: boolean };
      if (response.ok && data.ok) return json({ ok: true });
    } catch {
      // Avoid exposing upstream errors that may contain the bot URL or token.
    }
    return json({ ok: false, error: 'Telegram сейчас недоступен.' }, 502);
  } catch (error) {
    return errorResponse(error);
  }
};

export const ALL: APIRoute = () => json({ ok: false, error: 'Method not allowed' }, 405);
