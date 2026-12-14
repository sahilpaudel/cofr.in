import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build as viteBuild, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { PUBLIC_SEO, SEO_LASTMOD, buildRouteJsonLd } from './src/lib/seo.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSitemapXml() {
  const urls = Object.values(PUBLIC_SEO)
    .map(
      (meta) => `  <url>
    <loc>${escapeHtml(meta.canonical)}</loc>
    <lastmod>${SEO_LASTMOD}</lastmod>
    <changefreq>${meta.changefreq}</changefreq>
    <priority>${meta.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

/**
 * Prerender every public route with React SSR into static HTML files and emit
 * a matching sitemap.xml so GitHub Pages returns HTTP 200 with full HTML,
 * per-route SEO meta tags, Open Graph/Twitter cards, and JSON-LD.
 */
function seoStaticPagesPlugin() {
  return {
    name: 'coffer-seo-static-pages',
    async closeBundle() {
      const outDir = path.resolve('build');
      const indexFile = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexFile)) return;
      const baseHtml = fs.readFileSync(indexFile, 'utf8');

      const ssrDir = path.resolve('.ssr-tmp');
      fs.rmSync(ssrDir, { recursive: true, force: true });

      let renderPublicRoute;
      try {
        await viteBuild({
          configFile: false,
          logLevel: 'silent',
          plugins: [react()],
          build: {
            ssr: path.resolve('src/ssr.jsx'),
            outDir: ssrDir,
            emptyOutDir: true,
            rollupOptions: {
              output: {
                format: 'esm',
                entryFileNames: 'ssr.mjs',
              },
            },
          },
        });
        const ssrModule = await import(`${pathToFileURL(path.join(ssrDir, 'ssr.mjs')).href}?t=${Date.now()}`);
        renderPublicRoute = ssrModule.renderPublicRoute;

        for (const [routePath, meta] of Object.entries(PUBLIC_SEO)) {
          const escTitle = escapeHtml(meta.title);
          const escDesc = escapeHtml(meta.description);
          const escCanonical = escapeHtml(meta.canonical);
          const escAlt = escapeHtml(meta.ogAlt || meta.title);
          const appHtml = renderPublicRoute(routePath);
          const jsonLd = buildRouteJsonLd(routePath);

          const html = baseHtml
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${escTitle}</title>`)
            .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escDesc}" />`)
            .replace(/<meta name="robots" content="[^"]*"\s*\/>/, `<meta name="robots" content="${escapeHtml(meta.robots)}" />`)
            .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escCanonical}" />`)
            .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escCanonical}" />`)
            .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escTitle}" />`)
            .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escDesc}" />`)
            .replace(/<meta property="og:image:alt" content="[^"]*"\s*\/>/, `<meta property="og:image:alt" content="${escAlt}" />`)
            .replace(/<meta name="twitter:url" content="[^"]*"\s*\/>/, `<meta name="twitter:url" content="${escCanonical}" />`)
            .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escTitle}" />`)
            .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escDesc}" />`)
            .replace(/<meta name="twitter:image:alt" content="[^"]*"\s*\/>/, `<meta name="twitter:image:alt" content="${escAlt}" />`)
            .replace(
              /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
              `<script type="application/ld+json">\n    ${jsonLd}\n    </script>`
            )
            .replace(/<!--app-html-->[\s\S]*?<!--\/app-html-->/, appHtml);

          const targetFile = routePath === '/'
            ? indexFile
            : path.join(outDir, `${routePath.replace(/^\//, '')}.html`);
          fs.writeFileSync(targetFile, html, 'utf8');
        }

        const sitemapXml = buildSitemapXml();
        fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemapXml, 'utf8');
        fs.writeFileSync(path.resolve('public/sitemap.xml'), sitemapXml, 'utf8');
      } finally {
        fs.rmSync(ssrDir, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), seoStaticPagesPlugin()],
  server: { port: 5173, open: true },
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 1400,
  },
  resolve: {
    alias: {
      // browser bundle — avoids Node.js fs/path/stream deps in the main entry
      exceljs: 'exceljs/dist/exceljs.min.js',
    },
  },
});
