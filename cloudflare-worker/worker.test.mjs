import test from 'node:test';
import assert from 'node:assert/strict';
import {
  handleRequest,
  normalizarPerfil,
  parseAllowedOrigins,
  validarUid,
} from './worker.js';

function createMemoryCache() {
  const store = new Map();
  return {
    store,
    async match(req) {
      const hit = store.get(req.url);
      return hit ? hit.clone() : undefined;
    },
    async put(req, res) {
      store.set(req.url, res.clone());
    },
  };
}

function createMemoryKv() {
  const store = new Map();
  return {
    store,
    async get(key) {
      return store.get(key) ?? null;
    },
    async put(key, value, options) {
      store.set(key, String(value));
      this.lastOptions = options;
    },
  };
}

function createCtx() {
  const pending = [];
  return {
    waitUntil(promise) {
      pending.push(promise);
    },
    async flush() {
      await Promise.all(pending);
    },
  };
}

const BASE_ENV = {
  ALLOWED_ORIGINS: 'https://nuvemgg.shop,https://www.nuvemgg.shop,http://localhost:5500',
};

test('parseAllowedOrigins acepta los 3 origenes configurados sin barra final', () => {
  const origins = parseAllowedOrigins(BASE_ENV.ALLOWED_ORIGINS);
  assert.deepEqual([...origins], [
    'https://nuvemgg.shop',
    'https://www.nuvemgg.shop',
    'http://localhost:5500',
  ]);
});

test('validarUid solo acepta digitos entre 5 y 15 caracteres', () => {
  assert.equal(validarUid('2579249340'), '2579249340');
  assert.equal(validarUid('12345'), '12345');
  assert.equal(validarUid('1234'), null);
  assert.equal(validarUid('1234567890123456'), null);
  assert.equal(validarUid('12ab56'), null);
  assert.equal(validarUid(''), null);
  assert.equal(validarUid(null), null);
});

test('normalizarPerfil escapa HTML en nombre y aplica fallbacks', () => {
  assert.deepEqual(
    normalizarPerfil({ player: { name: '<script>"A&B\'</script>', region_name: 'SAC', level: 68 } }),
    {
      ok: true,
      nombre: '&lt;script&gt;&quot;A&amp;B&#39;&lt;/script&gt;',
      region: 'SAC',
      level: 68,
    },
  );
  assert.deepEqual(
    normalizarPerfil({ name: 'RootName' }),
    { ok: true, nombre: 'RootName', region: 'No indicada', level: null },
  );
  assert.equal(normalizarPerfil({ success: false, name: 'Ghost' }), null);
});

test('OPTIONS preflight devuelve 204 con origen exacto o 403 sin headers CORS', async () => {
  const allowed = await handleRequest(
    new Request('https://worker.example/?uid=2579249340', {
      method: 'OPTIONS',
      headers: { Origin: 'https://nuvemgg.shop' },
    }),
    BASE_ENV,
    createCtx(),
  );
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), 'https://nuvemgg.shop');
  assert.equal(allowed.headers.get('Vary'), 'Origin');

  const blocked = await handleRequest(
    new Request('https://worker.example/?uid=2579249340', {
      method: 'OPTIONS',
      headers: { Origin: 'https://otro-sitio.com' },
    }),
    BASE_ENV,
    createCtx(),
  );
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get('Access-Control-Allow-Origin'), null);
  assert.equal(blocked.headers.get('Access-Control-Allow-Methods'), null);
});

test('GET devuelve 403 para origen no autorizado, 405 para POST y 400 para UID invalido', async () => {
  const env = { ...BASE_ENV, FF_RL: createMemoryKv() };

  const badOrigin = await handleRequest(
    new Request('https://worker.example/?uid=2579249340', {
      headers: { Origin: 'https://attacker.com', 'CF-Connecting-IP': '1.1.1.1' },
    }),
    env,
    createCtx(),
    { cacheImpl: createMemoryCache() },
  );
  assert.equal(badOrigin.status, 403);
  assert.equal(badOrigin.headers.get('Access-Control-Allow-Origin'), null);

  const badMethod = await handleRequest(
    new Request('https://worker.example/?uid=2579249340', {
      method: 'POST',
      headers: { Origin: 'https://nuvemgg.shop' },
    }),
    env,
    createCtx(),
    { cacheImpl: createMemoryCache() },
  );
  assert.equal(badMethod.status, 405);

  const badUid = await handleRequest(
    new Request('https://worker.example/?uid=12ab3', {
      headers: { Origin: 'http://localhost:5500', 'CF-Connecting-IP': '1.1.1.1' },
    }),
    env,
    createCtx(),
    { cacheImpl: createMemoryCache() },
  );
  assert.equal(badUid.status, 400);
  assert.equal((await badUid.json()).ok, false);
});

test('Cache API guarda 600s por UID sin mezclar headers CORS entre origenes permitidos', async () => {
  const cache = createMemoryCache();
  const env = { ...BASE_ENV, FF_RL: createMemoryKv() };
  let fetchCalls = 0;

  const fetchImpl = async () => {
    fetchCalls += 1;
    return new Response(
      JSON.stringify({ success: true, player: { name: 'NuvemHero', region_name: 'US', level: 55 } }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    );
  };

  const ctx1 = createCtx();
  const res1 = await handleRequest(
    new Request('https://worker.example/?uid=2579249340', {
      headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '2.2.2.2' },
    }),
    env,
    ctx1,
    { cacheImpl: cache, fetchImpl, nowImpl: () => 1_700_000_000_000 },
  );
  await ctx1.flush();

  assert.equal(res1.status, 200);
  assert.equal(res1.headers.get('X-Cache'), 'MISS');
  assert.equal(res1.headers.get('Cache-Control'), 'public, max-age=600');
  assert.equal(res1.headers.get('Access-Control-Allow-Origin'), 'https://nuvemgg.shop');
  assert.deepEqual(await res1.json(), { ok: true, nombre: 'NuvemHero', region: 'US', level: 55 });
  assert.equal(fetchCalls, 1);

  const cachedEntry = cache.store.get('https://ff-verifier-cache.internal/v1/player?uid=2579249340');
  assert.ok(cachedEntry);
  assert.equal(cachedEntry.headers.get('Access-Control-Allow-Origin'), null);

  const ctx2 = createCtx();
  const res2 = await handleRequest(
    new Request('https://worker.example/?uid=2579249340&extra=1', {
      headers: { Origin: 'https://www.nuvemgg.shop', 'CF-Connecting-IP': '2.2.2.3' },
    }),
    env,
    ctx2,
    { cacheImpl: cache, fetchImpl, nowImpl: () => 1_700_000_001_000 },
  );
  await ctx2.flush();

  assert.equal(res2.status, 200);
  assert.equal(res2.headers.get('X-Cache'), 'HIT');
  assert.equal(res2.headers.get('Access-Control-Allow-Origin'), 'https://www.nuvemgg.shop');
  assert.equal(fetchCalls, 1);
});

test('AuraFFX reintenta 429 y devuelve 404 (no encontrado) o 502 (fallo proveedor / timeout)', async () => {
  const env = { ...BASE_ENV, FF_RL: createMemoryKv() };
  let attempts = 0;

  const resRetry = await handleRequest(
    new Request('https://worker.example/?uid=555555', {
      headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '3.3.3.3' },
    }),
    env,
    createCtx(),
    {
      cacheImpl: createMemoryCache(),
      retryDelay429Ms: 0,
      sleepImpl: async () => {},
      fetchImpl: async () => {
        attempts += 1;
        if (attempts < 3) return new Response('', { status: 429 });
        return new Response(JSON.stringify({ player: { name: 'RetryOk', region: 'BR', level: 40 } }), { status: 200 });
      },
    },
  );
  assert.equal(resRetry.status, 200);
  assert.equal(attempts, 3);
  assert.equal((await resRetry.json()).nombre, 'RetryOk');

  const cacheNotFound = createMemoryCache();
  const res404 = await handleRequest(
    new Request('https://worker.example/?uid=666666', {
      headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '3.3.3.3' },
    }),
    env,
    createCtx(),
    {
      cacheImpl: cacheNotFound,
      fetchImpl: async () => new Response(JSON.stringify({ success: false }), { status: 200 }),
    },
  );
  assert.equal(res404.status, 404);
  assert.equal(cacheNotFound.store.size, 0);

  const res502Timeout = await handleRequest(
    new Request('https://worker.example/?uid=777777', {
      headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '3.3.3.3' },
    }),
    env,
    createCtx(),
    {
      cacheImpl: createMemoryCache(),
      fetchImpl: async () => {
        const err = new Error('timeout');
        err.name = 'AbortError';
        throw err;
      },
    },
  );
  assert.equal(res502Timeout.status, 502);

  const res502Exhausted = await handleRequest(
    new Request('https://worker.example/?uid=888888', {
      headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '3.3.3.3' },
    }),
    env,
    createCtx(),
    {
      cacheImpl: createMemoryCache(),
      retryDelay429Ms: 0,
      sleepImpl: async () => {},
      fetchImpl: async () => new Response('', { status: 429 }),
    },
  );
  assert.equal(res502Exhausted.status, 502);
});

test('KV FF_RL limita exactamente a 10 consultas por IP en 60s y devuelve 429 con Retry-After', async () => {
  const cache = createMemoryCache();
  const kv = createMemoryKv();
  const env = { ...BASE_ENV, FF_RL: kv };
  const fixedNow = 1_700_000_010_000;
  const fetchImpl = async () =>
    new Response(JSON.stringify({ name: 'PlayerOk', region: 'SAC' }), { status: 200 });

  for (let i = 0; i < 10; i += 1) {
    const ctx = createCtx();
    const res = await handleRequest(
      new Request('https://worker.example/?uid=111111', {
        headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '9.9.9.9' },
      }),
      env,
      ctx,
      { cacheImpl: cache, fetchImpl, nowImpl: () => fixedNow },
    );
    await ctx.flush();
    assert.equal(res.status, 200);
  }

  const limited = await handleRequest(
    new Request('https://worker.example/?uid=111111', {
      headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '9.9.9.9' },
    }),
    env,
    createCtx(),
    { cacheImpl: cache, fetchImpl, nowImpl: () => fixedNow },
  );
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('Retry-After')) >= 1);
  assert.equal((await limited.json()).ok, false);

  const otherIp = await handleRequest(
    new Request('https://worker.example/?uid=111111', {
      headers: { Origin: 'https://nuvemgg.shop', 'CF-Connecting-IP': '8.8.8.8' },
    }),
    env,
    createCtx(),
    { cacheImpl: cache, fetchImpl, nowImpl: () => fixedNow },
  );
  assert.equal(otherIp.status, 200);
});
