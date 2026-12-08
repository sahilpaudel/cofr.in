import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { PUBLIC_SEO, FAQS, SITE_NAME, SITE_URL } from './src/lib/seo.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildRouteJsonLd(routePath, meta) {
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: meta.title, item: meta.canonical },
    ],
  };
  const webPage = {
    '@type': 'WebPage',
    name: meta.title,
    url: meta.canonical,
    description: meta.description,
    inLanguage: 'en',
  };
  const graph = [webPage, breadcrumb];
  if (routePath === '/about') {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

function buildNoscript(routePath, meta) {
  const faqHtml = routePath === '/about'
    ? `<h2>Frequently Asked Questions</h2><dl>${FAQS.map((f) => `<dt><strong>${escapeHtml(f.q)}</strong></dt><dd>${escapeHtml(f.a)}</dd>`).join('')}</dl>`
    : '';
  return `<noscript>
        <main style="max-width:720px;margin:48px auto;padding:0 24px;font-family:system-ui,sans-serif;color:#ededed;background:#0a0a0a;">
          <h1>${escapeHtml(meta.title)}</h1>
          <p>${escapeHtml(meta.description)}</p>
          ${faqHtml}
          <nav><a href="/">Home</a> · <a href="/about">About</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></nav>
        </main>
      </noscript>`;
}

/** Emit static HTML files for public routes so GitHub Pages returns HTTP 200 with per-route SEO metadata. */
function seoStaticPagesPlugin() {
  return {
    name: 'coffer-seo-static-pages',
    closeBundle() {
      const outDir = path.resolve('build');
      const indexFile = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexFile)) return;
      const baseHtml = fs.readFileSync(indexFile, 'utf8');

      for (const [routePath, meta] of Object.entries(PUBLIC_SEO)) {
        if (routePath === '/') continue;
        const slug = routePath.replace(/^\//, '');
        const escTitle = escapeHtml(meta.title);
        const escDesc = escapeHtml(meta.description);
        const escCanonical = escapeHtml(meta.canonical);

        let html = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${escTitle}</title>`)
          .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escDesc}" />`)
          .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escCanonical}" />`)
          .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${escCanonical}" />`)
          .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escTitle}" />`)
          .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escDesc}" />`)
          .replace(/<meta name="twitter:url" content="[^"]*"\s*\/>/, `<meta name="twitter:url" content="${escCanonical}" />`)
          .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escTitle}" />`)
          .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escDesc}" />`)
          .replace(
            /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
            `<script type="application/ld+json">\n    ${buildRouteJsonLd(routePath, meta)}\n    </script>`
          )
          .replace(/<noscript>[\s\S]*?<\/noscript>/, buildNoscript(routePath, meta));

        fs.writeFileSync(path.join(outDir, `${slug}.html`), html, 'utf8');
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
