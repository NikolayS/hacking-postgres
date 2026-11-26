import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve, relative } from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { load } from 'cheerio';
import config from '../astro.config.mjs';

const root = new URL('../dist/', import.meta.url).pathname;
const origin = new URL(config.site).origin;
const directory = join(root, 'social');
await mkdir(directory, { recursive: true });
const logo = (await readFile(new URL('./assets/postgresql.svg', import.meta.url))).toString('base64');
const escape = (s) => s.replace(/[<>&"']/g, c => ({'<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&apos;'})[c]);
function wrap(text, limit) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > limit) { lines.push(line); line = ''; }
    // Keep long unbroken names inside the card as well.
    let rest = word;
    while (rest.length > limit) { if (line) { lines.push(line); line = ''; } lines.push(rest.slice(0, limit)); rest = rest.slice(limit); }
    line += (line ? ' ' : '') + rest;
  }
  if (line) lines.push(line);
  return lines;
}
function card(title, path) {
  const section = path.split('/').filter(Boolean)[0];
  const category = ({topics:'TOPIC', sessions:'SESSION', people:'PEOPLE', projects:'PROJECT', work:'PATCHES & REVIEWS', bugs:'BUGS', todo:'FOLLOW-UP WORK'})[section] ?? 'PUBLIC WORKBENCH';
  const heading = path === '/' ? 'Hacking Postgres' : title.replace(/^#/, '');
  let size = 76;
  let lines;
  do { lines = wrap(heading, Math.floor(930 / (size * 0.64))); if (lines.length <= 3) break; size -= 2; } while (size > 24);
  if (lines.length > 3) throw new Error(`Social title does not fit: ${title}`);
  const top = 260 + (3 - lines.length) * 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#183a45" stroke-width="1"/></pattern><linearGradient id="bg"><stop stop-color="#081820"/><stop offset="1" stop-color="#123644"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#bg)"/><rect width="1200" height="630" fill="url(#grid)" opacity=".5"/>
  <path d="M0 0H1200" stroke="#65d46e" stroke-width="12"/>
  <rect x="54" y="48" width="740" height="48" rx="5" fill="#163c4b"/>
  <text x="74" y="81" fill="#f5f3dc" font-family="DejaVu Sans,sans-serif" font-size="25" font-weight="bold" letter-spacing="2">POSTGRES AGENTIC HACKING</text>
  <image href="data:image/svg+xml;base64,${logo}" x="1000" y="46" width="144" height="150"/>
  <text x="56" y="181" fill="#ffd34d" font-family="DejaVu Sans,sans-serif" font-size="23" font-weight="bold" letter-spacing="4">${escape(category)}</text>
  ${lines.map((line, i) => `<text x="52" y="${top + i * (size + 12)}" fill="${i === 0 ? '#fff7da' : '#ffd34d'}" font-family="DejaVu Sans,sans-serif" font-weight="bold" font-size="${size}">${escape(line)}</text>`).join('')}
  <path d="M56 513H1144" stroke="#367181" stroke-width="2"/>
  <text x="56" y="558" fill="#a4c6c9" font-family="DejaVu Sans,sans-serif" font-size="24">Sessions · patches · reviews · community</text>
  <text x="56" y="601" fill="#65d46e" font-family="DejaVu Sans Mono,monospace" font-size="25">hacking.postgres.tv</text>
  <text x="1144" y="601" text-anchor="end" fill="#a4c6c9" font-family="DejaVu Sans Mono,monospace" font-size="23">[join the hacking]</text>
  </svg>`;
}
let count = 0;
async function scan(dir) {
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== 'social') await scan(file); continue; }
    if (!entry.name.endsWith('.html') || entry.name === '404.html') continue;
    const $ = load(await readFile(file, 'utf8'));
    const canonical = $('link[rel="canonical"]').attr('href');
    if (!canonical) throw new Error(`Missing canonical: ${file}`);
    const page = new URL(canonical);
    if (page.origin !== origin) throw new Error(`Unexpected origin: ${page}`);
    const title = $('meta[property="og:title"]').attr('content') || $('title').text();
    const description = $('meta[name="description"]').attr('content') || '';
    const oldImage = $('meta[property="og:image"]').attr('content');
    let pixels;
    let isCover = false;
    // Existing local session artwork is kept intact: contain, never crop faces.
    // Remote YouTube thumbnails are not build dependencies; use branded cards instead.
    if (oldImage) {
      const url = new URL(oldImage, origin);
      if (url.origin === origin && url.pathname.startsWith('/covers/')) {
        const source = resolve(root, '.' + decodeURIComponent(url.pathname));
        if (relative(root, source).startsWith('..')) throw new Error('Image outside build output');
        pixels = await sharp(await readFile(source)).resize(1200, 630, {fit:'contain', background:'#081820'}).png().toBuffer();
        isCover = true;
      }
    }
    if (!pixels) pixels = await sharp(Buffer.from(card(title.replace(/ — Postgres Hacking$/, ''), page.pathname))).png().toBuffer();
    if (pixels.length > 5_000_000) throw new Error(`Oversized social card: ${page}`);
    const hash = createHash('sha256').update(pixels).digest('hex').slice(0, 20);
    const image = `${origin}/social/${hash}.png`;
    await writeFile(join(directory, `${hash}.png`), pixels);
    function meta(key, value, attribute = 'property') {
      $(`meta[${attribute}="${key}"]`).remove();
      $('<meta>').attr(attribute, key).attr('content', String(value)).appendTo('head');
    }
    const alt = isCover ? `Session cover: ${title}` : `Postgres Agentic Hacking — ${title}`;
    meta('og:image', image); meta('og:image:secure_url', image);
    meta('og:image:type', 'image/png'); meta('og:image:width', 1200); meta('og:image:height', 630); meta('og:image:alt', alt);
    for (const [key,value] of Object.entries({card:'summary_large_image', title, description, image, 'image:alt':alt})) meta(`twitter:${key}`, value, 'name');
    await writeFile(file, $.html());
    count++;
  }
}
await scan(root);
if (!count) throw new Error('No social cards generated');
console.log(`Social cards and metadata generated for ${count} pages.`);
