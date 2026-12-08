// Imports the staging Docusaurus help (staging.llumen.io/help) as markdown + images.
// Writes src/help/content/**/*.md, src/help/content/_inventory.json and public/help/img/*.
// usage: npm i --no-save turndown turndown-plugin-gfm node-html-parser && node scripts/import-help.mjs .
import { parse } from 'node-html-parser';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://staging.llumen.io';
const out = process.argv[2];
const contentDir = path.join(out, 'src/help/content');
const imgDir = path.join(out, 'public/help/img');
fs.mkdirSync(contentDir, { recursive: true });
fs.mkdirSync(imgDir, { recursive: true });

const get = async (u) => {
  const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!r.ok) throw new Error(`${r.status} ${u}`);
  return r;
};

const sitemap = await (await get(`${ORIGIN}/help/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].replace('https://llumen.example.com', ORIGIN))
  .filter((u) => !/\/(markdown-page|search)$/.test(u));

const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' });
td.use(gfm);
td.remove(['script', 'style', 'button']);
// Docusaurus admonitions -> GitHub-style callouts
td.addRule('admonition', {
  filter: (n) => n.nodeName === 'DIV' && /theme-admonition/.test(n.getAttribute('class') || ''),
  replacement: (content, n) => {
    const kind = ((n.getAttribute('class') || '').match(/theme-admonition-(\w+)/) || [])[1] || 'note';
    const body = content.trim().replace(/^\s*(note|tip|info|warning|danger|caution)\s*\n+/i, '');
    return `\n\n> [!${kind.toUpperCase()}]\n${body.split('\n').map((l) => '> ' + l).join('\n')}\n\n`;
  },
});
td.addRule('hashLink', { filter: (n) => n.nodeName === 'A' && /hash-link/.test(n.getAttribute('class') || ''), replacement: () => '' });

const images = new Map();
const nav = [];
const sidebarOrder = [];

for (const url of urls) {
  const html = await (await get(url)).text();
  const root = parse(html);
  const rel = url.replace(`${ORIGIN}/help/`, '').replace(/\/$/, '') || 'index';
  if (!sidebarOrder.length) {
    root.querySelectorAll('.theme-doc-sidebar-menu a.menu__link').forEach((a) =>
      sidebarOrder.push({ href: a.getAttribute('href'), label: a.text.trim() }));
  }
  const md = root.querySelector('.theme-doc-markdown') || root.querySelector('article') || root.querySelector('main');
  if (!md) { console.warn('no content', url); continue; }
  const crumbs = root.querySelectorAll('.breadcrumbs__item').map((b) => b.text.trim()).filter(Boolean);
  for (const img of md.querySelectorAll('img')) {
    const src = new URL(img.getAttribute('src'), url).href;
    const name = path.basename(new URL(src).pathname).replace(/-[0-9a-f]{32}(\.\w+)$/, '$1');
    images.set(src, name);
    img.setAttribute('src', `/help/img/${name}`);
  }
  for (const a of md.querySelectorAll('a[href^="/help/"]')) {
    a.setAttribute('href', a.getAttribute('href').replace(/^\/help\//, '/').replace(/\/$/, '') || '/');
  }
  const title = (root.querySelector('title')?.text || '').replace(/ \| Llumen Documentation$/, '');
  const desc = root.querySelector('meta[name="description"]')?.getAttribute('content') || '';
  let body = td.turndown(md.innerHTML).replace(/​/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const front = ['---', `title: ${JSON.stringify(title)}`, `section: ${JSON.stringify(crumbs[0] || '')}`,
    `source: ${url}`, desc ? `description: ${JSON.stringify(desc)}` : null, '---', ''].filter((l) => l !== null).join('\n');
  const file = path.join(contentDir, `${rel}.md`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, front + '\n' + body + '\n');
  nav.push({ slug: rel, title, section: crumbs[0] || '', words: body.split(/\s+/).length,
    images: md.querySelectorAll('img').length });
  console.log('page', rel);
}

for (const [src, name] of images) {
  const buf = Buffer.from(await (await get(src)).arrayBuffer());
  fs.writeFileSync(path.join(imgDir, name), buf);
}
fs.writeFileSync(path.join(contentDir, '_inventory.json'), JSON.stringify({ sidebar: sidebarOrder, pages: nav }, null, 2));
console.log(`done: ${nav.length} pages, ${images.size} images`);
