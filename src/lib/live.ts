// The cabinet never calls the DLS API. School data is imported once and then
// only when an admin presses «Обновить из базы DLS» on /admin.

/** "Данные DLS: 3 дек., 09:23" */
export function syncedLabel(at: string | null | undefined): string {
  if (!at) return 'Данные DLS ещё не загружены';
  const d = new Date(at);
  return `Данные DLS от ${d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
}
