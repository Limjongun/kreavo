import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('Kreavo isolates public and seller routes with fresh D1 data', { timeout: 90_000 }, async t => {
  const persistence = await mkdtemp(join(tmpdir(), 'kreavo-test-'));
  const wrangler = 'node_modules/wrangler/bin/wrangler.js';
  const config = ['-c', 'wrangler.local.jsonc', '--local', '--persist-to', persistence];
  const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true' };
  const command = (...args) => execFileSync(process.execPath, [wrangler, ...args, ...config], {
    env, stdio: 'pipe', timeout: 20_000,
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

    server = spawn(process.execPath, [wrangler, 'dev', '--ip', '127.0.0.1', '--port', '0', '--inspector-port', '0', ...config], { env });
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
      assert.match(html, /src="\/theme\.js"/);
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
    assert.match(html, /href="\/favicon\.svg"/);
    assert.match(html, /src="\/storefront\.js"/);
    assert.match(html, /Desain untuk kerja kreatif/);
    assert.doesNotMatch(html, /Judul draf internal|Konsultasi Layout|Penawaran Draf/);
    assert.equal((await get('/t/studio-larik/p/paket-vektor')).status, 200);
    assert.equal((await get('/t/studio-larik', { method: 'HEAD' })).status, 200);
    for (const path of ['/theme.css', '/storefront.css', '/seller.css']) {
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
    const logoMark = await get('/media/logo-mark.svg');
    assert.equal(logoMark.status, 200);
    assert.match(logoMark.headers.get('Content-Type') ?? '', /image\/svg\+xml/);
    assert.match(await logoMark.text(), /k-bg/);

    for (const path of [
      '/t/studio-larik/p/konsultasi-layout', '/t/studio-larik/p/paket-rahasia',
      '/t/draft-demo', '/t/toko-absen', '/api/v1/public/stores/draft-demo',
      '/api/v1/unknown', '/app/unknown',
    ]) {
      assert.equal((await get(path)).status, 404, path);
    }
    assert.equal((await get('/api/v1/public/stores/studio-larik', { method: 'POST' })).status, 404);
    for (const path of ['', '/pages/produk', '/pages/tentang', '/pages/faq', '/pages/kontak', '/p/kit-identitas']) {
      assert.equal((await get('/templates/digital-store' + path)).status, 200, path);
    }
    const template = await (await get('/templates/digital-store')).text();
    assert.match(template, /Studio Setara.*mod-hero/s);
    assert.match(template, /Bangun identitas visualmu/);
    assert.match(template, /href="\/favicon\.svg"/);
    assert.match(template, /src="\/storefront\.js"/);
    assert.equal((await get('/templates/digital-store/pages/unknown')).status, 404);
    assert.equal((await get('/templates/unknown')).status, 404);
    assert.equal((await get('/t/studio-larik/pages/produk')).status, 404);
    await verifySeller(get, base, command);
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

async function verifySeller(get, base, command) {
  const post = (path, data, cookie, origin = base) => get(path, {
    method: 'POST',
    redirect: 'manual',
    headers: { Origin: origin, ...(cookie ? { Cookie: cookie } : {}) },
    body: new URLSearchParams(data),
  });
  const enter = async persona => {
    const response = await post('/auth/local', { persona });
    assert.equal(response.status, 303);
    const header = response.headers.get('Set-Cookie');
    assert.match(header, /^kreavo-local-seller=[a-f0-9]{64};/);
    assert.match(header, /HttpOnly/i);
    assert.match(header, /SameSite=Lax/i);
    assert.match(header, /Max-Age=28800/i);
    return header.split(';')[0];
  };
  const profile = (slug, name) => ({
    slug, name, description: 'Deskripsi toko contoh.', terms: 'kreavo-trial-v1',
  });
  const page = (path, cookie) => get(path, { headers: { Cookie: cookie }, redirect: 'manual' });

  const loginPage = await get('/seller');
  assert.equal(loginPage.headers.get('Referrer-Policy'), 'same-origin');
  const loginMarkup = await loginPage.text();
  assert.match(loginMarkup, /Masuk sebagai Seller A/);
  const register = await get('/seller/register');
  assert.equal(register.status, 200);
  const registerMarkup = await register.text();
  assert.match(registerMarkup, /Daftar sebagai seller/);
  const deniedGoogle = await get('/seller/register?login=denied&email=tamu%40example.com');
  assert.match(await deniedGoogle.text(), /Akun Google tamu@example\.com belum terdaftar di daftar undangan trial/);
  const deniedInvalid = await (await get('/seller/register?login=denied&email=%3Cscript%3E')).text();
  assert.match(deniedInvalid, /Akun ini belum mendapat akses ke trial seller/);
  assert.doesNotMatch(deniedInvalid, /<script>/);
  assert.equal((await get('/seller.js')).status, 200);
  assert.equal((await post('/auth/local', { persona: 'seller-a' }, null, 'https://example.com')).status, 403);
  assert.equal((await post('/auth/local', { persona: 'seller-fake' })).status, 422);
  assert.equal((await post('/auth/google/start', {})).status, 404);

  // Email + password auth (local mode has no allowlist).
  assert.match(loginMarkup, /action="\/auth\/password\/login"/);
  assert.match(loginMarkup, /href="\/seller\/forgot"/);
  assert.match(loginMarkup, /data-theme-toggle/);
  assert.match(loginMarkup, /src="\/theme\.js"/);
  assert.match(registerMarkup, /action="\/auth\/password\/register"/);
  assert.match(registerMarkup, /name="confirm"/);
  assert.match(registerMarkup, /name="terms"/);
  assert.equal(await (await get('/auth.css')).status, 200);
  assert.equal((await get('/theme.js')).status, 200);
  assert.equal((await get('/media/icon-sun.svg')).status, 200);
  assert.equal((await get('/media/icon-moon.svg')).status, 200);

  const passwordEmail = 'password-seller@example.com';
  const password = 'Rahasia123';
  const mismatch = await post('/auth/password/register', {
    name: 'Password Seller', email: passwordEmail, password, confirm: 'Berbeda123', terms: 'kreavo-trial-v1',
  });
  assert.equal(mismatch.status, 422);
  assert.match(await mismatch.text(), /Konfirmasi password belum sama/);
  const weak = await post('/auth/password/register', {
    name: 'Password Seller', email: passwordEmail, password: 'abc', confirm: 'abc', terms: 'kreavo-trial-v1',
  });
  assert.equal(weak.status, 422);
  const noTerms = await post('/auth/password/register', {
    name: 'Password Seller', email: passwordEmail, password, confirm: password,
  });
  assert.equal(noTerms.status, 422);
  const created = await post('/auth/password/register', {
    name: 'Password Seller', email: 'Password-Seller@Example.com', password, confirm: password,
    terms: 'kreavo-trial-v1', remember: '1',
  });
  assert.equal(created.status, 303);
  const createdHeader = created.headers.get('Set-Cookie');
  assert.match(createdHeader, /^kreavo-local-seller=[a-f0-9]{64};/);
  assert.match(createdHeader, /Max-Age=2592000/i);
  assert.match(createdHeader, /HttpOnly/i);
  const createdSession = createdHeader.split(';')[0];
  assert.match(await (await page('/seller', createdSession)).text(), /Buat toko pertamamu/);

  const duplicate = await post('/auth/password/register', {
    name: 'Password Seller', email: passwordEmail, password, confirm: password, terms: 'kreavo-trial-v1',
  });
  assert.equal(duplicate.status, 409);
  assert.match(await duplicate.text(), /sudah terdaftar/);
  const storedCredentials = JSON.parse(command('d1', 'execute', 'kreavo-local', '--json', '--command',
    `SELECT email, name, password_hash FROM seller_credentials WHERE email = '${passwordEmail}'`).toString())[0].results;
  assert.equal(storedCredentials.length, 1);
  assert.equal(storedCredentials[0].email, passwordEmail);
  assert.match(storedCredentials[0].password_hash, /^pbkdf2-sha256\$100000\$[a-f0-9]{32}\$[a-f0-9]{64}$/);
  assert.ok(!storedCredentials[0].password_hash.includes(password));
  const termsCount = JSON.parse(command('d1', 'execute', 'kreavo-local', '--json', '--command',
    `SELECT COUNT(*) AS total FROM seller_terms_acceptances WHERE user_id = (SELECT user_id FROM seller_credentials WHERE email = '${passwordEmail}')`).toString())[0].results[0].total;
  assert.equal(termsCount, 1);

  assert.equal((await post('/auth/logout', {}, createdSession)).status, 303);
  const badLogin = await post('/auth/password/login', { email: passwordEmail, password: 'SalahSekali1' });
  assert.equal(badLogin.status, 401);
  assert.equal(badLogin.headers.get('Referrer-Policy'), 'same-origin');
  assert.match(await badLogin.text(), /Email atau password salah/);
  const login = await post('/auth/password/login', { email: passwordEmail, password });
  assert.equal(login.status, 303);
  const loginHeader = login.headers.get('Set-Cookie');
  assert.match(loginHeader, /^kreavo-local-seller=[a-f0-9]{64};/);
  assert.match(loginHeader, /Max-Age=28800/i);
  const loginSession = loginHeader.split(';')[0];
  assert.match(await (await page('/seller', loginSession)).text(), /Buat toko pertamamu/);
  assert.equal((await post('/auth/logout', {}, loginSession)).status, 303);

  const forgotPage = await get('/seller/forgot');
  assert.equal(forgotPage.status, 200);
  assert.match(await forgotPage.text(), /Lupa password/);
  const forgot = await post('/auth/password/forgot', { email: passwordEmail });
  assert.equal(forgot.status, 200);
  assert.match(await forgot.text(), /Jika akun tersebut ada/);

  assert.equal((await post('/seller/stores', profile('toko-uji', 'Toko Uji'))).status, 303);

  const firstCookie = await enter('seller-a');
  const a = await enter('seller-a');
  const b = await enter('seller-b');
  assert.notEqual(firstCookie, a);
  assert.notEqual(a, b);
  const rotated = await post('/auth/local', { persona: 'seller-a' }, firstCookie);
  const aCurrent = rotated.headers.get('Set-Cookie').split(';')[0];
  assert.match(await (await page('/seller', firstCookie)).text(), /Masuk sebagai seller/);
  const onboardingHtml = await (await page('/seller', aCurrent)).text();
  assert.match(onboardingHtml, /Buat toko pertamamu/);
  assert.match(onboardingHtml, /src="\/theme\.js"/);
  assert.match(onboardingHtml, /data-theme-toggle/);
  assert.match(onboardingHtml, /data-theme-toggle/);
  assert.match(onboardingHtml, /href="\/seller\.css"/);

  assert.equal((await post('/seller/stores', profile('admin', 'Alamat Dicadangkan'), aCurrent)).status, 422);
  assert.equal((await post('/seller/stores', { ...profile('toko-a', 'Toko A'), terms: '' }, aCurrent)).status, 422);
  assert.equal((await post('/seller/stores', { ...profile('toko-a', 'Toko A'), owner_user_id: 'demo-user-larik' }, aCurrent)).status, 422);
  assert.equal((await post('/seller/stores', profile('toko-a', 'Toko A'), aCurrent, 'https://example.com')).status, 403);

  const createA = await post('/seller/stores', profile('toko-a', 'Toko A'), aCurrent);
  assert.equal(createA.status, 303);
  const pathA = createA.headers.get('Location');
  assert.match(pathA, /^\/seller\/stores\/[a-f0-9-]{36}$/);
  assert.equal((await post('/seller/stores', profile('toko-a', 'Toko B'), b)).status, 409);
  assert.equal((await post('/seller/stores', profile('toko-lain', 'Toko Lain'), aCurrent)).status, 409);

  const repeated = await Promise.all([
    post('/seller/stores', profile('toko-b', 'Toko B'), b),
    post('/seller/stores', profile('toko-b', 'Toko B'), b),
  ]);
  const pathB = repeated[0].headers.get('Location');
  for (const response of repeated) {
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('Location'), pathB);
  }
  assert.notEqual(pathA, pathB);

  for (const [path, owner, outsider, name] of [[pathA, aCurrent, b, 'Toko A'], [pathB, b, aCurrent, 'Toko B']]) {
    const own = await page(path, owner);
    assert.equal(own.status, 200);
    assert.match(await own.text(), new RegExp('<h1>' + name + '</h1>'));
    assert.equal(own.headers.get('Cache-Control'), 'no-store');
    const other = await page(path, outsider);
    assert.equal(other.status, 404);
    assert.doesNotMatch(await other.text(), new RegExp(name));
    assert.equal((await page(path, '')).status, 303);
  }

  for (const slug of ['toko-a', 'toko-b']) {
    assert.equal((await get('/t/' + slug)).status, 404);
    assert.equal((await get('/api/v1/public/stores/' + slug)).status, 404);
  }
  const db = JSON.parse(command('d1', 'execute', 'kreavo-local', '--json', '--command', `
    SELECT s.slug, s.status, s.published_revision_id AS published, m.role,
           d.revision_no AS draft, t.version AS terms
    FROM stores AS s
    JOIN store_members AS m ON m.store_id = s.id AND m.user_id = s.owner_user_id
    JOIN store_drafts AS d ON d.store_id = s.id
    JOIN seller_terms_acceptances AS t ON t.user_id = s.owner_user_id
    WHERE s.slug IN ('toko-a', 'toko-b') ORDER BY s.slug
  `).toString());
  assert.deepEqual(db[0].results, ['toko-a', 'toko-b'].map(slug =>
    ({ slug, status: 'DRAFT', published: null, role: 'OWNER', draft: 1, terms: 'kreavo-trial-v1' })));

  // Remove metadata added by onboarding to simulate a store saved before the editor existed.
  command('d1', 'execute', 'kreavo-local', '--command', `
    UPDATE store_drafts SET config_json = json_remove(config_json, '$.profile')
    WHERE store_id = (SELECT id FROM stores WHERE slug = 'toko-a')
  `);
  const editor = await page(pathA + '/edit', aCurrent);
  assert.equal(editor.status, 200);
  assert.match(await editor.text(), /value="Toko A"/);
  const draft = { name: 'Toko A', title: 'Judul baru', description: 'Draf privat terbaru.',
    focus: '', accent: 'forest', revision: '1' };

  for (const suffix of ['/edit', '/preview', '/account']) {
    assert.equal((await page(pathA + suffix, b)).status, 404);
  }
  assert.equal((await post(pathA + '/edit', draft, b)).status, 404);
  assert.equal((await post(pathA + '/edit', draft, aCurrent, 'https://example.com')).status, 403);
  assert.equal((await post(pathA + '/edit', { ...draft, accent: 'red' }, aCurrent)).status, 422);

  const writes = await Promise.all([
    post(pathA + '/edit', draft, aCurrent),
    post(pathA + '/edit', { ...draft, title: 'Judul kedua' }, aCurrent),
  ]);
  assert.deepEqual(writes.map(response => response.status).sort(), [303, 409]);
  assert.match(await writes.find(response => response.status === 409).text(), /Draf berubah/);
  const dashboard = await page(pathA, aCurrent);
  assert.match(await dashboard.text(), /<h1>Toko A<\/h1>/);
  const preview = await page(pathA + '/preview?device=mobile', aCurrent);
  assert.equal(preview.status, 200);
  assert.equal(preview.headers.get('Cache-Control'), 'no-store');
  assert.match(await preview.text(), /preview-mobile.*lime-store.*Judul (baru|kedua)/s);
  assert.match(await (await page(pathA + '/account', aCurrent)).text(), /Akun uji lokal/);
  assert.equal((await get('/t/toko-a')).status, 404);

  command('d1', 'execute', 'kreavo-local', '--command', `
    INSERT INTO store_revisions (id, store_id, revision_no, name, config_json)
    SELECT 'toko-b-snapshot', s.id, 1, s.display_name, d.config_json
    FROM stores s JOIN store_drafts d ON d.store_id = s.id WHERE s.slug = 'toko-b';
    UPDATE stores SET status = 'LIVE', published_revision_id = 'toko-b-snapshot' WHERE slug = 'toko-b';
  `);
  assert.equal((await post(pathB + '/edit', { ...draft, title: 'Perubahan belum terbit' }, b)).status, 303);
  const publicB = (await (await get('/api/v1/public/stores/toko-b')).json()).data;
  assert.equal(publicB.config.hero.title, 'Toko B');
  assert.match(await (await page(pathB + '/preview', b)).text(), /Perubahan belum terbit/);
  command('d1', 'execute', 'kreavo-local', '--command', `
    DELETE FROM store_drafts WHERE store_id = (SELECT id FROM stores WHERE slug = 'toko-b')
  `);
  assert.match(await (await page(pathB + '/edit', b)).text(), /name="revision" value="0"/);
  assert.equal((await post(pathB + '/edit', { ...draft, title: 'Draf baru', revision: '0' }, b)).status, 303);
  assert.match(await (await page(pathB + '/preview', b)).text(), /Draf baru/);

  await verifyPublication({ get, page, post, command, base, pathA, pathB, a: aCurrent, b, draft });
  await verifyTemplate({ get, page, post, command, base, pathA, pathB, a: aCurrent, b });

  assert.equal((await post('/auth/logout', {}, aCurrent, 'https://example.com')).status, 403);
  assert.equal((await post('/auth/logout', {}, aCurrent)).status, 303);
  assert.equal((await page(pathA, aCurrent)).status, 303);
  assert.equal((await page(pathB, b)).status, 200);

  const stored = JSON.parse(command('d1', 'execute', 'kreavo-local', '--json', '--command',
    'SELECT token_hash FROM seller_sessions').toString())[0].results;
  assert.ok(stored.length > 0);
  const rawB = b.split('=')[1];
  assert.ok(stored.every(({ token_hash }) => token_hash.length === 64 && token_hash !== rawB));
  command('d1', 'execute', 'kreavo-local', '--command', 'UPDATE seller_sessions SET expires_at = unixepoch() - 1');
  assert.equal((await page(pathB, b)).status, 303);
}

async function verifyPublication({ get, page, post, command, base, pathA, pathB, a, b, draft }) {
  const publish = pathA + '/publish';
  const history = pathA + '/revisions';
  const restore = pathA + '/restore';
  const readSnapshots = () => JSON.parse(command('d1', 'execute', 'kreavo-local', '--json', '--command', `
    SELECT r.id, r.revision_no AS version, r.name, r.config_json AS config,
           (r.id = s.published_revision_id) AS active
    FROM store_revisions AS r JOIN stores AS s ON s.id = r.store_id
    WHERE s.slug = 'toko-a' ORDER BY r.revision_no
  `).toString())[0].results;
  const publicStore = async slug => {
    const response = await get('/api/v1/public/stores/' + slug);
    assert.equal(response.status, 200);
    return (await response.json()).data;
  };
  const first = { draft: '2', current: '', confirm: 'yes' };

  assert.match(await (await page(history, a)).text(), /Belum ada revisi terbit/);
  assert.match(await (await page(publish, a)).text(), /Kesiapan etalase/);
  assert.equal((await page(publish, b)).status, 404);
  assert.equal((await page(history, b)).status, 404);
  assert.equal((await page(history, '')).status, 303);
  assert.equal((await post(publish, first, b)).status, 404);
  assert.equal((await post(publish, first, a, 'https://example.com')).status, 403);
  assert.equal((await post(publish, { ...first, confirm: '' }, a)).status, 422);

  const writes = await Promise.all([post(publish, first, a), post(publish, first, a)]);
  assert.deepEqual(writes.map(response => response.status).sort(), [303, 409]);
  assert.equal(writes.find(response => response.status === 303).headers.get('Location'), publish + '?result=published');
  const [v1] = readSnapshots();
  assert.equal(v1.version, 1);
  assert.equal(v1.active, 1);
  const snapshot = await publicStore('toko-a');
  assert.deepEqual(snapshot.config, JSON.parse(v1.config));
  assert.equal(snapshot.config.profile, undefined, 'Editing a legacy draft must not add an unselected focus');
  const publishedPage = await page(publish + '?result=published', a);
  const publishedHtml = await publishedPage.text();
  assert.match(publishedHtml, /Etalase berhasil diterbitkan/);
  assert.ok(publishedHtml.includes(base + '/t/toko-a'));
  assert.match(publishedHtml, /Salin tautan/);
  assert.equal((await get('/t/toko-a')).status, 200);

  const changed = { ...draft, name: 'Studio A Revisi', title: 'Revisi etalase berikutnya', accent: 'violet', revision: '2' };
  assert.equal((await post(pathA + '/edit', changed, a)).status, 303);
  assert.equal((await publicStore('toko-a')).config.hero.title, snapshot.config.hero.title);
  assert.match(await (await page(pathA + '/preview', a)).text(), /Revisi etalase berikutnya/);
  assert.equal((await post(publish, { ...first, current: v1.id }, a)).status, 409);

  const second = { draft: '3', current: v1.id, confirm: 'yes' };
  assert.equal((await post(publish, second, a)).status, 303);
  const [, v2] = readSnapshots();
  assert.equal(v2.version, 2);
  assert.equal(v2.active, 1);
  assert.equal((await publicStore('toko-a')).config.hero.title, changed.title);
  assert.equal((await post(publish, { ...second, current: v2.id }, a)).status, 409);

  const rollback = { source: v1.id, current: v2.id, confirm: 'yes' };
  assert.equal((await post(restore, rollback, b)).status, 404);
  assert.equal((await post(restore, rollback, a, 'https://example.com')).status, 403);
  assert.equal((await post(restore, { ...rollback, source: 'toko-b-snapshot' }, a)).status, 404);
  assert.equal((await post(restore, { ...rollback, source: v2.id }, a)).status, 409);
  assert.equal((await post(restore, { ...rollback, confirm: '' }, a)).status, 422);

  const restores = await Promise.all([post(restore, rollback, a), post(restore, rollback, a)]);
  assert.deepEqual(restores.map(response => response.status).sort(), [303, 409]);
  const [old, secondStored, active] = readSnapshots();
  assert.equal(active.version, 3);
  assert.equal(active.active, 1);
  assert.equal(old.active, 0);
  assert.equal(secondStored.active, 0);
  assert.equal(old.config, v1.config);
  assert.equal(secondStored.config, v2.config);
  assert.equal(active.config, v1.config);
  assert.equal(active.name, v1.name);
  assert.deepEqual(await publicStore('toko-a'), snapshot);
  assert.match(await (await page(pathA + '/preview', a)).text(), /Revisi etalase berikutnya/);

  const renderedHistory = await page(history + '?result=restored', a);
  assert.equal(renderedHistory.headers.get('Cache-Control'), 'no-store');
  const historyHtml = await renderedHistory.text();
  assert.match(historyHtml, /Versi 3 .*Sedang tayang.*Versi 2 .*Versi 1 /s);
  assert.match(await (await page(history + '?before=3', a)).text(), /Versi 2 .*Versi 1 /s);

  assert.equal((await post(pathB + '/publish', { draft: '1', current: 'toko-b-snapshot', confirm: 'yes' }, b)).status, 303);
  assert.equal((await publicStore('toko-b')).config.hero.title, 'Draf baru');
  assert.deepEqual(await publicStore('toko-a'), snapshot);
}

async function verifyTemplate({ get, page, post, command, base, pathA, pathB, a, b }) {
  const editor = pathA + '/builder';
  const published = '/t/toko-a';
  const catalog = published + '/pages/produk';
  const current = () => JSON.parse(command('d1', 'execute', 'kreavo-local', '--json', '--command', `
    SELECT s.published_revision_id AS current, d.revision_no AS revision, d.config_json AS config
    FROM stores s JOIN store_drafts d ON d.store_id = s.id WHERE s.slug = 'toko-a'
  `).toString())[0].results[0];
  const update = (revision, config, cookie = a, origin = base) => get(editor, {
    method: 'POST', headers: { Cookie: cookie, Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ revision, config }),
  });

  const before = current();
  const apply = { template: 'digital-store', revision: String(before.revision), confirm: 'yes' };
  assert.match(await (await page(editor, a)).text(), /Gunakan template/);
  assert.equal((await page(editor, b)).status, 404);
  assert.equal((await post(editor + '/template', apply, b)).status, 404);
  assert.equal((await post(editor + '/template', { ...apply, confirm: '' }, a)).status, 422);
  assert.equal((await post(editor + '/template', apply, a)).status, 303);
  assert.equal((await post(editor + '/template', apply, a)).status, 409);
  assert.equal((await get(catalog)).status, 404);
  assert.match(await (await get(published)).text(), /Judul (baru|kedua)/);
  const builder = await (await page(editor, a)).text();
  assert.match(builder, /Pengaturan global.*Nama merek di header.*Teks footer/s);
  assert.match(builder, /data-page="faq"/);
  assert.equal((await page(pathA + '/edit', a)).headers.get('Location'), editor);

  const activated = current();
  const version = activated.revision;
  assert.equal(version, before.revision + 1);
  const config = JSON.parse(activated.config);
  assert.equal(config.schemaVersion, 2);
  assert.deepEqual(config.site.pages.map(item => item.slug), ['home', 'produk', 'tentang', 'faq', 'kontak']);
  assert.equal(config.site.pages[0].blocks[0].props.title, 'Revisi etalase berikutnya');
  config.site.header.brand = 'Header toko A';
  config.site.footer.title = 'Footer toko A';
  config.site.pages[1].title = 'Koleksi A';
  config.site.pages[0].blocks.splice(1, 0, {
    id: 'promo-baru', type: 'feature', version: 1, visible: true,
    props: { eyebrow: '', title: 'Kartu spesial A', body: 'Teks <b>aman</b>', tone: 'lime',
      buttonLabel: 'Lihat koleksi', buttonLink: 'page:produk' },
  });
  config.site.pages[0].blocks[2].visible = false;
  config.site.pages[1].blocks[0].props.layout = 'list';
  const invalid = structuredClone(config);
  invalid.site.header.buttonLink = 'page:tidak-ada';
  assert.equal((await update(version, invalid)).status, 422);
  invalid.site.header.buttonLink = 'http://example.com';
  assert.equal((await update(version, invalid)).status, 422);
  assert.equal((await update(version, config, b)).status, 404);
  assert.equal((await update(version, config, a, 'https://example.com')).status, 403);
  const responses = await Promise.all([update(version, config), update(version, config)]);
  assert.deepEqual(responses.map(response => response.status).sort(), [200, 409]);
  const saved = current();
  assert.equal(saved.revision, version + 1);

  const preview = await page(pathA + '/preview?device=mobile', a);
  const previewHtml = await preview.text();
  assert.match(previewHtml, /preview-mobile.*Header toko A.*Kartu spesial A.*Footer toko A/s);
  assert.match(previewHtml, /Teks &lt;b&gt;aman&lt;\/b&gt;/);
  assert.doesNotMatch(previewHtml, /class="mod-catalog"/);
  const productPreview = await page(pathA + '/preview?device=mobile&page=produk', a);
  assert.match(await productPreview.text(), /Koleksi A.*mod-offers-list/s);
  assert.equal((await page(pathA + '/preview?page=produk', b)).status, 404);
  assert.equal((await get(catalog)).status, 404);

  assert.equal((await post(pathA + '/publish', { draft: String(saved.revision), current: before.current, confirm: 'yes' }, a)).status, 303);
  const live = await (await get(published)).text();
  assert.match(live, /Header toko A.*Kartu spesial A.*Footer toko A/s);
  const catalogPage = await get(catalog);
  assert.equal(catalogPage.status, 200);
  assert.match(await catalogPage.text(), /Koleksi A.*mod-offers-list/s);
  const activatedB = await post(pathB + '/builder/template', { ...apply, revision: '1' }, b);
  assert.equal(activatedB.status, 303);
  assert.doesNotMatch(await (await page(pathB + '/preview', b)).text(), /Kartu spesial A|Header toko A/);
  assert.match(await (await get('/t/toko-b')).text(), /Draf baru/);

  const modular = current();
  assert.equal((await post(pathA + '/restore', { source: before.current, current: modular.current, confirm: 'yes' }, a)).status, 303);
  assert.equal((await get(catalog)).status, 404);
  assert.doesNotMatch(await (await get(published)).text(), /Kartu spesial A/);
  assert.match(await (await page(pathA + '/preview', a)).text(), /Kartu spesial A/);
  assert.equal((await post(pathA + '/restore', { source: modular.current, current: current().current, confirm: 'yes' }, a)).status, 303);
  assert.equal((await get(catalog)).status, 200);
}
