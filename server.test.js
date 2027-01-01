import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { app } from './server.js';

function request(server, path) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}${path}`, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on('error', reject);
  });
}

test('serves static app files and blocks internal server/config files', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    const home = await request(server, '/');
    assert.equal(home.status, 200);
    assert.match(home.body, /ZAGORA/);
    assert.match(home.body, /Zagora_Weather_Mountain_Emblem_e2861984\.png/);
    assert.doesNotMatch(home.body, /KRD GROUP|KRD Group/);

    const manifest = await request(server, '/manifest.json');
    assert.equal(manifest.status, 200);
    assert.match(manifest.headers['content-type'] || '', /manifest\+json|json/);
    const manifestJson = JSON.parse(manifest.body);
    assert.equal(manifestJson.id, '/');
    assert.equal(manifestJson.short_name, 'ZAGORA');
    assert.equal(manifestJson.start_url, '/');
    assert.equal(manifestJson.scope, '/');
    assert.equal(manifestJson.display, 'standalone');
    assert.ok(manifestJson.icons.some((i) => i.sizes === '192x192' && i.purpose === 'any'));
    assert.ok(manifestJson.icons.some((i) => i.sizes === '512x512' && i.purpose === 'any'));
    assert.ok(manifestJson.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));

    const sw = await request(server, '/sw.js');
    assert.equal(sw.status, 200);
    assert.match(sw.headers['cache-control'] || '', /no-cache/);
    assert.match(sw.body, /zagora-static-v1/);

    const pwaInstallJs = await request(server, '/pwa-install.js');
    assert.equal(pwaInstallJs.status, 200);
    assert.match(pwaInstallJs.body, /detectPlatform/);

    for (const iconPath of [
      '/icons/apple-touch-icon.png',
      '/icons/pwa-192x192.png',
      '/icons/pwa-512x512.png',
      '/icons/pwa-maskable-512x512.png',
    ]) {
      const res = await request(server, iconPath);
      assert.equal(res.status, 200, `Expected 200 for ${iconPath}`);
    }

    const logo = await request(server, '/assets/aistudio/Zagora_Weather_Mountain_Emblem_e2861984.png');
    assert.equal(logo.status, 200);

    const bgImage = await request(server, '/assets/aistudio/5d0587624f1a6a6f3c2b15929e8fd681_6ead3d0c.jpg');
    assert.equal(bgImage.status, 200);

    const bgMusic = await request(server, '/assets/aistudio/Har_Kurdin_Har_Kurd_Abin_6dc5d1cc.m4a');
    assert.equal(bgMusic.status, 200);
    assert.match(bgMusic.headers['content-type'] || '', /audio\//);
    assert.match(home.body, /Har_Kurdin_Har_Kurd_Abin_6dc5d1cc\.m4a/);
    assert.match(home.body, /<audio[^>]+id="bgMusic"[^>]+loop/);
    assert.doesNotMatch(home.body, /id="musicPrompt"/);
    assert.match(home.body, /id="installAppBtn"/);
    assert.match(home.body, /apple-touch-icon\.png/);

    const citiesJs = await request(server, '/cities-data.js');
    assert.equal(citiesJs.status, 200);
    assert.match(citiesJs.body, /ئامەد/);
    assert.match(citiesJs.body, /قامیشلۆ/);
    assert.match(citiesJs.body, /کرماشان/);

    const serverJs = await request(server, '/server.js');
    assert.equal(serverJs.status, 404);

    const pwaTestJs = await request(server, '/pwa.test.js');
    assert.equal(pwaTestJs.status, 404);

    const pkgJson = await request(server, '/package.json');
    assert.equal(pkgJson.status, 404);

    const vercelCfgReq = await request(server, '/vercel.json');
    assert.equal(vercelCfgReq.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('vercel.json and dist/ static build output are valid', () => {
  const vercelCfg = JSON.parse(fs.readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
  assert.equal(vercelCfg.outputDirectory, 'dist');
  assert.equal(vercelCfg.framework, null);

  for (const file of [
    './dist/index.html',
    './dist/cities-data.js',
    './dist/manifest.json',
    './dist/sw.js',
    './dist/pwa-install.js',
    './dist/icons/apple-touch-icon.png',
    './dist/icons/pwa-192x192.png',
    './dist/icons/pwa-512x512.png',
    './dist/icons/pwa-maskable-512x512.png',
    './dist/assets/aistudio/Zagora_Weather_Mountain_Emblem_e2861984.png',
    './dist/assets/aistudio/5d0587624f1a6a6f3c2b15929e8fd681_6ead3d0c.jpg',
    './dist/assets/aistudio/Har_Kurdin_Har_Kurd_Abin_6dc5d1cc.m4a',
  ]) {
    assert.ok(fs.existsSync(new URL(file, import.meta.url)), `Missing built file ${file}`);
  }
});
