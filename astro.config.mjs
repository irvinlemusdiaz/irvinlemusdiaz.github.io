// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://irvinlemusdiaz.com',
  // Every page is listed in /sitemap-index.xml for search engines (not the 404 page, the /og/ preview images or the icon files).
  integrations: [sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/og/') && !page.includes('favicon') && !page.includes('apple-touch-icon') })],
  markdown: {
    // Code blocks follow the site's light/dark switch (see .astro-code in site.css)
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
});
