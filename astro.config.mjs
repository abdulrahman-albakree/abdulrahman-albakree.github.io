import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// الرابط الأساسي: GitHub Pages (يفتح في اليمن). نسخة احتياط على albakree.pages.dev
export default defineConfig({
  site: 'https://abdulrahman-albakree.github.io',
  integrations: [sitemap()],
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
