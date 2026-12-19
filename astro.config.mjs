// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://irvinlemusdiaz.com',
  // Every page is listed in /sitemap-index.xml for search engines (not the 404 page or the /og/ preview images).
  integrations: [sitemap({ filter: (page) => !page.includes('/404') && !page.includes('/og/') })],
  markdown: {
    // Code blocks follow the site's light/dark switch (see .astro-code in site.css)
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
});
