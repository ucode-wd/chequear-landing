// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkBlogCtas from './src/plugins/remark-blog-ctas.mjs';
import remarkTableScroll from './src/plugins/remark-table-scroll.mjs';

// https://astro.build/config
export default defineConfig({
  trailingSlash: 'never',
  site: 'https://chequearapp.com.ar',
  integrations: [
    // CTAs automáticos dentro de los artículos y tablas con scroll en el celular
    mdx({ remarkPlugins: [remarkBlogCtas, remarkTableScroll] }),
    sitemap({ filter: (page) => !page.includes('/compra/') }),
  ],
  vite: {
    plugins: [tailwindcss()]
  }
});