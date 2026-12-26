import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeHtmlEntities,
  getFfInitial,
  isFfCacheFresh,
  normalizeFfWorkerResponse,
  sanitizeFfUid,
  verifyFreeFireId,
} from './ffVerifier';

test('sanitizeFfUid strips non-digits and enforces max 15 chars', () => {
  assert.equal(sanitizeFfUid('25ab79249340999999'), '257924934099999');
});

test('decodeHtmlEntities and normalizeFfWorkerResponse parse Worker JSON safely', () => {
  assert.equal(decodeHtmlEntities('A&amp;B &lt;Pro&gt; &quot;1&#39;'), 'A&B <Pro> "1\'');
  const profile = normalizeFfWorkerResponse(
    { ok: true, nombre: 'A&amp;B &lt;script&gt;', region: 'Bangladesh', level: 70 },
    '2579249340',
    '2026-12-26T04:00:00.000Z'
  );
  assert.deepEqual(profile, {
    uid: '2579249340',
    nombre: 'A&B <script>',
    region: 'Bangladesh',
    level: 70,
    verifiedAt: '2026-12-26T04:00:00.000Z',
  });
  assert.equal(normalizeFfWorkerResponse({ ok: false, error: 'not found' }, '12345'), null);
  assert.equal(getFfInitial('  nuvem'), 'N');
});

test('isFfCacheFresh respects 10-minute TTL', () => {
  const now = Date.parse('2026-12-26T04:10:00.000Z');
  assert.equal(
    isFfCacheFresh(
      { uid: '12345', nombre: 'Ok', region: 'SAC', level: 10, verifiedAt: '2026-12-26T04:05:00.000Z' },
      now
    ),
    true
  );
  assert.equal(
    isFfCacheFresh(
      { uid: '12345', nombre: 'Ok', region: 'SAC', level: 10, verifiedAt: '2026-12-26T03:59:00.000Z' },
      now
    ),
    false
  );
});

test('verifyFreeFireId handles validation, 200, 403, 404, 429 Retry-After, 502, and AbortError', async () => {
  const bad = await verifyFreeFireId('12a3', { useCache: false });
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.equal(bad.kind, 'validation');

  const ok = await verifyFreeFireId('2579249340', {
    useCache: false,
    fetchImpl: async () =>
      new Response(JSON.stringify({ ok: true, nombre: 'Hero', region: 'US', level: 55 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
  });
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.profile.nombre, 'Hero');

  const forbidden = await verifyFreeFireId('2579249340', {
    useCache: false,
    fetchImpl: async () => new Response(JSON.stringify({ ok: false }), { status: 403 }),
  });
  assert.equal(forbidden.ok, false);
  if (!forbidden.ok) assert.equal(forbidden.kind, 'forbidden');

  const notFound = await verifyFreeFireId('2579249340', {
    useCache: false,
    fetchImpl: async () => new Response(JSON.stringify({ ok: false }), { status: 404 }),
  });
  assert.equal(notFound.ok, false);
  if (!notFound.ok) assert.equal(notFound.kind, 'not_found');

  const rateLimited = await verifyFreeFireId('2579249340', {
    useCache: false,
    fetchImpl: async () =>
      new Response(JSON.stringify({ ok: false }), {
        status: 429,
        headers: { 'Retry-After': '38' },
      }),
  });
  assert.equal(rateLimited.ok, false);
  if (!rateLimited.ok) {
    assert.equal(rateLimited.kind, 'rate_limit');
    assert.equal(rateLimited.retryAfterSec, 38);
  }

  const badGateway = await verifyFreeFireId('2579249340', {
    useCache: false,
    fetchImpl: async () => new Response(JSON.stringify({ ok: false }), { status: 502 }),
  });
  assert.equal(badGateway.ok, false);
  if (!badGateway.ok) assert.equal(badGateway.kind, 'network');

  const timeout = await verifyFreeFireId('2579249340', {
    useCache: false,
    fetchImpl: async () => {
      const err = new Error('aborted');
      err.name = 'AbortError';
      throw err;
    },
  });
  assert.equal(timeout.ok, false);
  if (!timeout.ok) assert.equal(timeout.kind, 'network');
});
