// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static output: the whole site is HTML/CSS at deploy time, so Cloudflare
// Pages serves it from cache with no server to patch or scale.
export default defineConfig({
  site: 'https://zoraizawan.com',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
});
