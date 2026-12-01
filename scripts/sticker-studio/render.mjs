import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Install three@0.180.0 and playwright in a separate tools folder.
// Run node scripts/sticker-studio/render.mjs <tools folder> <output folder> [sticker IDs...].
const [toolsFolder, outputFolder, ...sample] = process.argv.slice(2);
if (!toolsFolder || !outputFolder) throw new Error('Provide tools and output folders.');
const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(resolve(toolsFolder), 'package.json'));
const { chromium } = require('playwright');
const three = resolve(dirname(require.resolve('three')), '..');

const catalogs = await Promise.all(
  ['sticker-packs', 'technology-stickers'].map(async (name) =>
    JSON.parse(await readFile(join(here, '../../src/lib', name + '.json'), 'utf8')),
  ),
);
const assets = new Map();
for (const [index, catalog] of catalogs.entries()) {
  for (const [pack, items] of Object.entries(catalog)) {
    for (const [id, name] of Object.entries(items)) {
      if (!assets.has(id))
        assets.set(id, { id, pack, name, path: `${index === 0 ? 'packs' : 'tech-3d'}/${id}.webp` });
    }
  }
}
for (const id of ['desk', 'moods', 'wildlife', 'party', 'hardware', 'developer', 'react']) {
  assets.set('feature-' + id, {
    id,
    pack: 'feature',
    path: id === 'react' ? 'react-button.webp' : `collection-art/${id}.webp`,
  });
}
// Bulk runs preserve the original technology logos.
const targets = sample.length
  ? sample.map((id) => {
      const asset = assets.get(id);
      if (!asset) throw new Error('Unknown sticker ' + id);
      return asset;
    })
  : [...assets.values()].filter(({ path }) => !path.startsWith('tech-3d/'));

const html = `<!doctype html><meta charset="utf-8">
<script type="importmap">{"imports":{"three":"/three/three.module.js","three/addons/geometries/RoundedBoxGeometry.js":"/rounded.js"}}</script>
<script type="module">
  import { renderSticker } from '/scene.mjs';
  window.renderSticker = renderSticker;
</script>`;
const modules = new Map(
  ['scene', 'desk', 'moods', 'party', 'primitives', 'technology', 'wildlife'].map((name) => [
    '/' + name + '.mjs',
    join(here, name + '.mjs'),
  ]),
);
for (const name of ['three.module.js', 'three.core.js'])
  modules.set('/three/' + name, join(three, 'build', name));
modules.set('/rounded.js', join(three, 'examples/jsm/geometries/RoundedBoxGeometry.js'));
const server = createServer(async (request, response) => {
  if (request.url === '/') {
    response.writeHead(200, { 'Content-Type': 'text/html' }).end(html);
  } else if (modules.has(request.url)) {
    try {
      const source = await readFile(modules.get(request.url));
      response.writeHead(200, { 'Content-Type': 'text/javascript' }).end(source);
    } catch {
      response.writeHead(500).end();
    }
  } else response.writeHead(404).end();
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));

let browser;
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 320, height: 320 } });
  page.on('pageerror', (error) => console.error(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => typeof window.renderSticker === 'function');
  const destination = resolve(outputFolder);
  for (const path of new Set(targets.map((item) => dirname(join(destination, item.path)))))
    await mkdir(path, { recursive: true });
  for (const [index, asset] of targets.entries()) {
    const image = await page
      .evaluate((entry) => window.renderSticker(entry), asset)
      .catch((error) => {
        throw new Error(asset.id + ': ' + error.message, { cause: error });
      });
    if (!image.startsWith('data:image/webp;base64,'))
      throw new Error('WebP encoding failed for ' + asset.id);
    await writeFile(join(destination, asset.path), Buffer.from(image.split(',')[1], 'base64'));
    if ((index + 1) % 50 === 0 || index === targets.length - 1)
      console.log(`Rendered ${index + 1}/${targets.length}`);
  }
} finally {
  await browser?.close();
  server.close();
}
