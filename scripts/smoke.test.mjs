import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('Kreavo serves published tenants from a fresh local D1 database', { timeout: 60_000 }, async t => {
  const persistence = await mkdtemp(join(tmpdir(), 'kreavo-test-'));
  const wrangler = 'node_modules/wrangler/bin/wrangler.js';
  const config = ['-c', 'wrangler.local.jsonc', '--local', '--persist-to', persistence];
  const command = (...args) => execFileSync(process.execPath, [wrangler, ...args, ...config], {
    stdio: 'pipe', timeout: 20_000,
  });
  let server;
  let output = '';
  try {
    command('d1', 'migrations', 'apply', 'kreavo-local');
    const seed = ['d1', 'execute', 'kreavo-local', '--file', 'seeds/demo.sql'];
    command(...seed);
    command(...seed);
    assert.throws(() => command('d1', 'execute', 'kreavo-local', '--command',
      "UPDATE stores SET published_revision_id = 'demo-revision-ruang' WHERE id = 'demo-store-larik'"),
    /FOREIGN KEY constraint failed/i);

    server = spawn(process.execPath, [wrangler, 'dev', '--ip', '127.0.0.1', '--port', '0', '--inspector-port', '0', ...config]);
    server.stderr.on('data', chunk => { output += chunk; });
    const base = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Local Worker did not start in time')), 20_000);
      server.once('error', reject);
      server.once('exit', code => reject(new Error('Local Worker exited with code ' + code)));
      server.stdout.on('data', chunk => {
        output += chunk;
        const url = output.match(/Ready on (http:\/\/127\.0\.0\.1:\d+)/)?.[1];
        if (url) {
          clearTimeout(timer);
          resolve(url);
        }
      });
      server.once('exit', () => clearTimeout(timer));
    });
    const get = (path, options) => fetch(new URL(path, base), options);

    for (const path of ['/', '/app']) {
      const shell = await get(path);
      assert.equal(shell.status, 200);
      assert.equal(shell.headers.get('X-Robots-Tag'), 'noindex, nofollow');
      const html = await shell.text();
      assert.match(html, /href="\/theme\.css"/);
      const script = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
      assert.ok(script, 'React shell points to a built asset');
      assert.equal((await get(script)).status, 200);
    }

    const health = await get('/api/v1/health');
    assert.equal(health.status, 200);
    const healthBody = await health.json();
    assert.equal(healthBody.data.environment, 'local');
    assert.ok(healthBody.requestId);
    assert.equal((await get('/api/v1/ready')).status, 200);

    const larik = await get('/api/v1/public/stores/studio-larik');
    const { data } = await larik.json();
    assert.equal(larik.status, 200);
    assert.deepEqual(Object.keys(data).sort(), ['config', 'name', 'offers', 'slug']);
    assert.deepEqual(data.offers.map(offer => offer.slug), ['desain-poster', 'paket-vektor']);

    const ruang = await get('/api/v1/public/stores/ruang-rakit');
    const ruangBody = await ruang.json();
    assert.equal(ruang.status, 200);
    assert.deepEqual(ruangBody.data.offers.map(offer => offer.slug), ['konsultasi-layout']);

    const storefront = await get('/t/studio-larik');
    assert.equal(storefront.status, 200);
    assert.equal(storefront.headers.get('X-Robots-Tag'), 'noindex, nofollow');
    assert.match(storefront.headers.get('Content-Security-Policy'), /frame-ancestors/);
    const html = await storefront.text();
    assert.match(html, /^<!doctype html>/i);
    assert.match(html, /href="\/theme\.css"/);
    assert.match(html, /Desain untuk kerja kreatif/);
    assert.doesNotMatch(html, /Judul draf internal|Konsultasi Layout|Penawaran Draf/);
    assert.equal((await get('/t/studio-larik/p/paket-vektor')).status, 200);
    assert.equal((await get('/t/studio-larik', { method: 'HEAD' })).status, 200);
    for (const path of ['/theme.css', '/storefront.css']) {
      const css = await get(path);
      assert.equal(css.status, 200, path);
      assert.match(css.headers.get('Content-Type'), /^text\/css/);
      await css.body.cancel();
    }
    for (const path of ['/media/studio-larik.webp', '/media/ruang-rakit.webp']) {
      const cover = await get(path);
      assert.equal(cover.status, 200, path);
      assert.equal(cover.headers.get('Content-Type'), 'image/webp');
      await cover.body.cancel();
    }

    for (const path of [
      '/t/studio-larik/p/konsultasi-layout', '/t/studio-larik/p/paket-rahasia',
      '/t/draft-demo', '/t/toko-absen', '/api/v1/public/stores/draft-demo',
      '/api/v1/unknown', '/app/unknown',
    ]) {
      assert.equal((await get(path)).status, 404, path);
    }
    assert.equal((await get('/api/v1/public/stores/studio-larik', { method: 'POST' })).status, 404);
  } catch (error) {
    if (output) t.diagnostic(output);
    throw error;
  } finally {
    try {
      if (server && server.exitCode === null && server.signalCode === null) {
        const exited = once(server, 'exit');
        server.kill();
        await exited;
      }
    } finally {
      await rm(persistence, { recursive: true, force: true });
    }
  }
});
