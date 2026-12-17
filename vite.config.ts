import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import { renderSeoDocument, renderSitemap, seoForRequest } from './src/seo/document.ts';

function deskoSeo(): Plugin {
  return {
    name: 'desko-seo',
    transformIndexHtml(html, ctx) {
      return renderSeoDocument(html, seoForRequest(ctx.path));
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemap() });
    },
    configurePreviewServer(server) {
      const indexPath = path.resolve(server.config.root, server.config.build.outDir, 'index.html');
      server.middlewares.use((req, res, next) => {
        const requestUrl = req.url ?? '/';
        const { pathname } = new URL(requestUrl, 'http://localhost');
        const isHtmlPath = pathname === '/index.html' ||
          (!pathname.startsWith('/api/') && !path.extname(pathname));
        if ((req.method !== 'GET' && req.method !== 'HEAD') || !isHtmlPath || !fs.existsSync(indexPath)) return next();
        const head = seoForRequest(requestUrl);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        if (head.noindex) res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        res.end(req.method === 'HEAD' ? undefined : renderSeoDocument(fs.readFileSync(indexPath, 'utf8'), head));
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      deskoSeo(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
