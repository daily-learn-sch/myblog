import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('docs/.vitepress/dist');

const REQUIRED_FILES = [
  'index.html',
  'about.html',
  'tutorials/index.html',
  'tutorials/adspower-resip-proxy-debug.html',
  'tutorials/ailearn-auto-publish.html',
  'tutorials/claude-api-relay-guide.html',
  'tutorials/claude-desktop-try-again.html',
  'tutorials/claude-multi-account-switch.html',
  'tutorials/claude-wireguard-vpn.html',
  'tutorials/ideavim-setup-guide.html',
  'tutorials/ollama-openwebui-setup-guide.html',
  'tutorials/residential-proxy-vps-relay.html',
  'tutorials/supabase-postgresql-mysql-guide.html',
  'tutorials/vpn-tools-guide.html',
  'guides/hk-2026-guide.html',
  'guides/vacation-49d-2027.html',
  'skills/claude-session-sync/SKILL.md',
  'skills/claude-session-sync/SKILL.cn.md',
  'CNAME',
  'robots.txt',
  'rss.xml',
  'rss/styles.xsl',
  'sitemap-index.xml',
  'favicon.svg',
  'favicon.ico',
  'apple-touch-icon.png',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'pagefind/pagefind.js',
  'search-index.json',
];

let failed = false;
function fail(msg) {
  console.error(`[CHECK FAIL] ${msg}`);
  failed = true;
}

// 1. Ensure both /tutorials/ (tutorials/index.html) and /tutorials (tutorials.html) work on GitHub Pages,
//    and both /sitemap-index.xml and /sitemap.xml return 200
const tutorialsFlat = path.join(DIST_DIR, 'tutorials.html');
const tutorialsIdx = path.join(DIST_DIR, 'tutorials/index.html');
if (fs.existsSync(tutorialsFlat)) {
  fs.mkdirSync(path.dirname(tutorialsIdx), { recursive: true });
  fs.copyFileSync(tutorialsFlat, tutorialsIdx);
}

const sitemapIdx = path.join(DIST_DIR, 'sitemap-index.xml');
const sitemapAlias = path.join(DIST_DIR, 'sitemap.xml');
if (fs.existsSync(sitemapIdx) && !fs.existsSync(sitemapAlias)) {
  fs.copyFileSync(sitemapIdx, sitemapAlias);
}

// 2. Verify all required files exist
for (const rel of REQUIRED_FILES) {
  const full = path.join(DIST_DIR, rel);
  if (!fs.existsSync(full)) {
    fail(`Missing required build output: ${rel}`);
  }
}

// 3. Verify CNAME content
const cnamePath = path.join(DIST_DIR, 'CNAME');
if (fs.existsSync(cnamePath)) {
  const cname = fs.readFileSync(cnamePath, 'utf8').trim();
  if (cname !== 'blog.xiaohaixiong.com') {
    fail(`Unexpected CNAME value: ${cname}`);
  }
}

// 4. Inspect generated HTML files for regressions
function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p, out);
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const htmlFiles = walkHtml(DIST_DIR);
for (const file of htmlFiles) {
  const rel = path.relative(DIST_DIR, file);
  const content = fs.readFileSync(file, 'utf8');

  if (!content.includes('monitor.xiaohaixiong.com/t.js')) {
    fail(`Missing monitor.xiaohaixiong.com/t.js in ${rel}`);
  }
  if (rel.startsWith('guides/')) continue;

  if (content.includes('/myblog/skills/') || content.includes('daily-learn-sch.github.io/myblog')) {
    fail(`Leftover /myblog/ reference found in ${rel}`);
  }
  if (/href="\.\/[^"]+\.md(#[^"]*)?"/.test(content)) {
    fail(`Unrewritten relative .md link found in ${rel}`);
  }
  if (content.includes('<p>[[toc]]</p>')) {
    fail(`Unstripped [[toc]] marker found in ${rel}`);
  }
  if (/<p>:::\s*(tip|warning|danger|info|details)\b/.test(content)) {
    fail(`Unconverted VitePress ::: container found in ${rel}`);
  }
  if (content.includes('c4Diagram') || content.includes('sankeyDiagram')) {
    fail(`Unexpected client Mermaid chunk preloaded in ${rel}`);
  }
}

// 5. Verify RSS links do not emit broken trailing slashes on article URLs
const rssPath = path.join(DIST_DIR, 'rss.xml');
if (fs.existsSync(rssPath)) {
  const rssContent = fs.readFileSync(rssPath, 'utf8');
  if (/\/tutorials\/[a-z0-9-]+\/<\/link>/.test(rssContent)) {
    fail('RSS feed contains trailing slash on /tutorials/<slug>/ which 404s on GitHub Pages');
  }
  if (!rssContent.includes('<?xml-stylesheet href="/rss/styles.xsl" type="text/xsl"?>')) {
    fail('RSS feed missing XSLT stylesheet declaration');
  }
}

if (failed) {
  process.exit(1);
}

console.log(`[CHECK OK] Verified ${REQUIRED_FILES.length} required routes/assets and ${htmlFiles.length} HTML files.`);
