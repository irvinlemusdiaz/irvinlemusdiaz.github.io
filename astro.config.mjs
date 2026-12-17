// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://irvinlemusdiaz.com',
  markdown: {
    // Code blocks follow the site's light/dark switch (see .astro-code in site.css)
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
});
