// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { eventConfig } from './src/config/event.ts';

// https://astro.build/config
export default defineConfig({
  site: eventConfig.seo.siteUrl,
  integrations: [sitemap()],
});
