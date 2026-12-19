// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://irvinlemusdiaz.com',
  // Every page is listed in /sitemap-index.xml for search engines (except the 404 page).
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  markdown: {
    // Code blocks follow the site's light/dark switch (see .astro-code in site.css)
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
});
