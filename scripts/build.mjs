import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
await Promise.all([
  mkdir('docs/assets', { recursive: true }),
  mkdir('.build-cache', { recursive: true }),
]);

function hash(contents) {
  return createHash('sha256').update(contents).digest('hex').slice(0, 16);
}

const activeAssets = new Set();
async function fingerprint(name, extension, contents) {
  const filename = `${name}.${hash(contents)}.${extension}`;
  activeAssets.add(filename);
  await writeFile(`docs/assets/${filename}`, contents, { flag: 'wx' }).catch(error => {
    if (error.code !== 'EEXIST') throw error;
  });
  return `./assets/${filename}`;
}

async function replace(path, data) {
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, data);
  await rename(temporary, path);
}

const release = { css: '', js: '', images: {} };
const fontName = 'fraunces-game.woff2';
const font = await fingerprint('fraunces', 'woff2', await readFile(`src/fonts/${fontName}`));
await fingerprint('fraunces-license', 'txt', await readFile('src/fonts/OFL.txt'));

const css = (await readFile('src/game.css', 'utf8')).replace(fontName, basename(font));
const js = await readFile('src/game.js', 'utf8');
const [styles, game] = await Promise.all([
  transform(css, { loader: 'css', minify: true }),
  transform(js, { loader: 'js', format: 'esm', minify: true }),
]);
release.css = await fingerprint('game', 'css', styles.code);
release.js = await fingerprint('game', 'js', game.code);

// Artwork displayed much smaller than its source is encoded at roughly 2×
// the game's design size. The window keeps its native size for the snow mask.
const imageSettings = {
  table: ['-q', '88'],
  window_closed: ['-q', '90'],
  ingredients: ['-resize', '1076', '806', '-q', '94', '-sharp_yuv'],
  recipe: ['-resize', '900', '0', '-q', '95', '-sharp_yuv'],
  parchment: ['-resize', '1074', '778', '-q', '96', '-sharp_yuv'],
  keys: ['-lossless'],
  lock: ['-resize', '1203', '735', '-q', '94'],
  lock_open: ['-resize', '1203', '735', '-q', '94'],
  check: ['-resize', '208', '204', '-lossless', '-exact'],
  frame: ['-lossless', '-exact'],
};
const imageSources = { check: 'images/tick.png', keys: 'src/keys-strip.png' };
const encoder = execFileSync('cwebp', ['-version']).toString().trim();
for (const [name, settings] of Object.entries(imageSettings)) {
  const input = imageSources[name] ?? `images/${name}.png`;
  const original = await readFile(input);
  const options = ['-quiet', '-m', '6', ...settings];
  const cacheKey = hash(JSON.stringify([encoder, options, hash(original)]));
  const cachePath = `.build-cache/${cacheKey}.webp`;
  const encoded = await readFile(cachePath).catch(async error => {
    if (error.code !== 'ENOENT') throw error;
    const result = execFileSync('cwebp', [...options, input, '-o', '-'], { maxBuffer: 16 * 1024 * 1024 });
    await replace(cachePath, result);
    return result;
  });
  const useWebP = encoded.length < original.length;
  const optimized = useWebP ? encoded : original;
  release.images[name] = await fingerprint(name, useWebP ? 'webp' : 'png', optimized);
  console.log(`${name.padEnd(14)} ${original.length.toString().padStart(9)} → ${optimized.length.toString().padStart(9)} bytes`);
}
await replace('docs/index.html', await readFile('src/index.html'));
await replace('docs/.nojekyll', '');
await replace('docs/release.json', JSON.stringify(release) + '\n');

// Use only before the first deployment, when no CDN can serve older manifests.
if (process.argv.includes('--prune')) {
  for (const filename of await readdir('docs/assets')) {
    if (!activeAssets.has(filename) && /^[a-z_-]+\.[0-9a-f]{16}\.[a-z0-9]+$/.test(filename)) {
      await unlink(`docs/assets/${filename}`);
    }
  }
}
