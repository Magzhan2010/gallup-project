// @ts-check
import { defineConfig, envField } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import vercel from '@astrojs/vercel';

export default defineConfig({
  // Pages are pre-rendered; only routes with `prerender = false` (the API) run on Vercel.
  output: 'static',
  adapter: vercel(),
  integrations: [tailwind({ applyBaseStyles: false })],
  env: {
    schema: {
      TELEGRAM_BOT_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      TELEGRAM_CHAT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      DLS_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Supabase secret (service role) key: only for creating student accounts on the server.
      SUPABASE_SERVICE_ROLE_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      DLS_API_URL: envField.string({ context: 'server', access: 'public', default: 'https://dls.edu.kz/api/v1' }),
      PUBLIC_SUPABASE_URL: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_SUPABASE_ANON_KEY: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
});
