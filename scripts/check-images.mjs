// Lists which of the site's 26 photos are still missing from public/img.
// Run: npm run check:images
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'img');
const names = [
  'hero-1', 'hero-2', 'hero-3', 'mosaic-big', 'tile-1', 'tile-2', 'sale', 'banner-a', 'banner-b', 'atelier', 'shop-room',
  'feat-2', 'feat-3', 'icon-1', 'icon-2', 'icon-3', 'icon-4', 'color-1', 'color-2', 'color-3',
  'gal-1', 'gal-2', 'gal-3', 'gal-4', 'gal-5', 'gal-6',
];

const missing = [];
const heavy = [];
for (const n of names) {
  const f = join(dir, `${n}.jpg`);
  if (!existsSync(f)) missing.push(`${n}.jpg`);
  else if (statSync(f).size > 600 * 1024) heavy.push(`${n}.jpg (${Math.round(statSync(f).size / 1024)} KB)`);
}

console.log(`Found ${names.length - missing.length} of ${names.length} images in public/img`);
if (missing.length) console.log('\nMissing:\n  ' + missing.join('\n  '));
if (heavy.length) console.log('\nOver 600 KB (compress these for speed):\n  ' + heavy.join('\n  '));
if (!missing.length && !heavy.length) console.log('All good!');
process.exitCode = missing.length ? 1 : 0;
