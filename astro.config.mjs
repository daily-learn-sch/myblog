import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkBlogEnhancements from './src/plugins/remark-blog-enhancements.mjs';
import rehypeTableWrap from './src/plugins/rehype-table-wrap.mjs';

export default defineConfig({
  site: 'https://blog.xiaohaixiong.com',
  publicDir: './docs/public',
  outDir: './docs/.vitepress/dist',
  build: {
    format: 'file',
    assets: '_astro',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/guides/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [remarkBlogEnhancements],
    rehypePlugins: [rehypeTableWrap],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      defaultColor: false,
      wrap: false,
    },
  },
});
