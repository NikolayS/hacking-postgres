import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import sharp from 'sharp';
import config from '../astro.config.mjs';
const root = new URL('../dist/', import.meta.url).pathname;
const origin = new URL(config.site).origin;
let count = 0;
async function check(directory) {
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, item.name);
    if (item.isDirectory()) { await check(file); continue; }
    if (!item.name.endsWith('.html') || item.name === '404.html') continue;
    const $ = load(await readFile(file, 'utf8'));
    const image = $('meta[property="og:image"]');
    assert.equal(image.length, 1, file);
    const url = new URL(image.attr('content'));
    assert.equal(url.origin, origin, file);
    assert.match(url.pathname, /^\/social\/[a-f0-9]+\.png$/);
    assert.equal($('meta[name="twitter:image"]').attr('content'), url.href);
    assert.equal($('meta[name="twitter:card"]').attr('content'), 'summary_large_image');
    assert.ok($('meta[property="og:image:alt"]').attr('content'));
    assert.equal($('meta[property="og:image:width"]').attr('content'), '1200');
    assert.equal($('meta[property="og:image:height"]').attr('content'), '630');
    const metadata = await sharp(join(root, url.pathname)).metadata();
    assert.equal(metadata.width, 1200);
    assert.equal(metadata.height, 630);
    assert.equal(metadata.format, 'png');
    count++;
  }
}
await check(root);
assert.ok(count > 0);
console.log(`Verified social metadata and image dimensions for ${count} pages.`);
