import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { PUBLIC_SEO, SITE_URL } from '../src/lib/seo.js';

const buildDir = path.resolve('build');
assert.ok(fs.existsSync(buildDir), 'build/ directory must exist (run npm run build first)');

const sitemapPath = path.join(buildDir, 'sitemap.xml');
assert.ok(fs.existsSync(sitemapPath), 'build/sitemap.xml must exist');
const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');

const robotsPath = path.join(buildDir, 'robots.txt');
assert.ok(fs.existsSync(robotsPath), 'build/robots.txt must exist');
const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
assert.match(robotsTxt, new RegExp(`Sitemap:\\s*${SITE_URL}/sitemap\\.xml`));

const llmsPath = path.join(buildDir, 'llms.txt');
assert.ok(fs.existsSync(llmsPath), 'build/llms.txt must exist');

const notFoundPath = path.join(buildDir, '404.html');
assert.ok(fs.existsSync(notFoundPath), 'build/404.html must exist');
assert.match(fs.readFileSync(notFoundPath, 'utf8'), /noindex/i, '404.html must include noindex');

const titles = new Set();
const descriptions = new Set();

for (const [routePath, meta] of Object.entries(PUBLIC_SEO)) {
  const filePath = routePath === '/'
    ? path.join(buildDir, 'index.html')
    : path.join(buildDir, `${routePath.replace(/^\//, '')}.html`);

  assert.ok(fs.existsSync(filePath), `Missing static HTML for ${routePath}: ${filePath}`);
  const html = fs.readFileSync(filePath, 'utf8');

  assert.ok(!html.includes('<!--app-html-->'), `${routePath} still contains raw <!--app-html--> marker`);
  assert.ok(!titles.has(meta.title), `Duplicate title for ${routePath}`);
  assert.ok(!descriptions.has(meta.description), `Duplicate description for ${routePath}`);
  titles.add(meta.title);
  descriptions.add(meta.description);

  const canonicalEscaped = meta.canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(html, new RegExp(`<link rel="canonical" href="${canonicalEscaped}"\\s*/?>`), `${routePath} canonical mismatch`);
  assert.match(html, /<meta name="robots" content="index, follow"\s*\/?>/, `${routePath} missing index, follow`);
  assert.match(html, new RegExp(`<meta property="og:url" content="${canonicalEscaped}"\\s*/?>`), `${routePath} og:url mismatch`);
  assert.match(html, new RegExp(`<meta name="twitter:url" content="${canonicalEscaped}"\\s*/?>`), `${routePath} twitter:url mismatch`);
  assert.match(html, /<h1[\s>]/, `${routePath} missing prerendered <h1>`);

  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(jsonLdMatch, `${routePath} missing JSON-LD`);
  const parsedLd = JSON.parse(jsonLdMatch[1]);
  assert.ok(Array.isArray(parsedLd['@graph']) && parsedLd['@graph'].length > 0, `${routePath} JSON-LD missing @graph`);

  const rootMatch = html.match(/<div id="root">([\s\S]*?)<\/div>\s*(?:<!--|<script|<\/body>)/);
  assert.ok(rootMatch, `${routePath} missing prerendered #root content`);
  const plainText = rootMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  assert.ok(plainText.length >= 400, `${routePath} prerendered text too short (${plainText.length} chars)`);

  assert.ok(sitemapXml.includes(`<loc>${meta.canonical}</loc>`), `sitemap.xml missing ${meta.canonical}`);
  console.log(`OK ${routePath.padEnd(32)} (${plainText.length} chars prerendered)`);
}

console.log(`Verified ${Object.keys(PUBLIC_SEO).length} public SEO routes successfully.`);
