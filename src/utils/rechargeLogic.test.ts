import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIAMOND_PACKAGES,
  OFFICIAL_PHONE,
  OFFICIAL_PHONE_FORMATTED,
  OFFICIAL_SUPPORT_EMAIL,
  formatCOP,
  formatMXNFromCOP,
  formatUSD,
  safeExternalHref,
  getPendingOrderDraft,
  savePendingOrderDraft,
  clearPendingOrderDraft,
  validatePlayerId,
  generateOrderId,
  buildWhatsAppOrderMessage,
  getCryptoWhatsAppLink,
  getGeneralWhatsAppLink,
  getSupportMailtoLink,
  generateOrderMailtoLink,
  ROBLOX_PACKAGES,
  TELEGRAM_PACKAGES,
  DISCORD_PACKAGES,
  SOCIAL_PACKAGES,
  PAYMENT_METHODS,
  getPaymentMethodsForCountry,
  validateAccount,
  findPackageByGameAndId,
  getPackageLabel,
  calculateOrderPricing,
  validateRobloxTwoFactorSelection,
  PENDING_DRAFT_KEY,
} from './rechargeLogic.ts';
import { computeTargetDimensions, isAllowedImageMagicBytes } from './imageCompression.ts';
import { getRoutePathForTab, isProgramPath, resolveRouteMeta } from '../config/routes.ts';
import { IMAGES } from '../config/images.ts';
import { EN } from '../translations.ts';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

test('Free Fire diamond packages match exact bonus totals, COP, and USD price list', () => {
  const expected: [string, number, number, number, number][] = [
    ['ff-110', 110, 10, 3000, 0.9],
    ['ff-341', 341, 31, 8000, 2.4],
    ['ff-572', 572, 52, 14000, 4.15],
    ['ff-1166', 1166, 106, 28000, 8.3],
    ['ff-2398', 2398, 218, 56000, 16.5],
    ['ff-6160', 6160, 560, 130000, 40],
  ];
  assert.equal(DIAMOND_PACKAGES.length, expected.length);
  for (const [id, diamonds, bonus, cop, usd] of expected) {
    const pkg = DIAMOND_PACKAGES.find((p) => p.id === id);
    assert.ok(pkg, `${id} pack must exist`);
    assert.equal(pkg.diamonds, diamonds);
    assert.equal(pkg.bonusDiamonds, bonus);
    assert.equal(pkg.priceCOP, cop);
    assert.equal(pkg.priceUSD, usd);
    const priced = calculateOrderPricing(pkg);
    assert.equal(priced.finalCOP, cop);
    assert.equal(priced.finalUSD, usd);
  }
});

test('official phone number and email match configured support contact', () => {
  assert.equal(OFFICIAL_PHONE, '573014200366');
  assert.equal(OFFICIAL_PHONE_FORMATTED, '+57 301 420 0366');
  assert.equal(OFFICIAL_SUPPORT_EMAIL, 'nuvemggshop@gmail.com');
});

test('formatCOP, formatMXNFromCOP, and formatUSD produce expected currency formats', () => {
  const cop = formatCOP(3000);
  assert.ok(cop.includes('3.000') || cop.includes('3,000') || cop.includes('3000'));
  assert.ok(cop.includes('COP'));
  assert.ok(cop.includes('$'));
  assert.equal(formatMXNFromCOP(3000), '$ 18 MXN');
  assert.equal(formatMXNFromCOP(8000), '$ 47 MXN');
  assert.equal(formatMXNFromCOP(14000), '$ 82 MXN');
  assert.equal(formatMXNFromCOP(28000), '$ 164 MXN');
  assert.equal(formatMXNFromCOP(56000), '$ 327 MXN');
  assert.equal(formatMXNFromCOP(130000), '$ 760 MXN');
  assert.equal(formatUSD(0.9), 'US$ 0.90');
  assert.equal(formatUSD(40), 'US$ 40.00');
});

test('safeExternalHref allows only https, http, and mailto URLs', () => {
  assert.equal(safeExternalHref('https://wa.me/573014200366'), 'https://wa.me/573014200366');
  assert.equal(safeExternalHref('mailto:nuvemggshop@gmail.com'), 'mailto:nuvemggshop@gmail.com');
  assert.equal(safeExternalHref('javascript:alert(1)'), '#');
  assert.equal(safeExternalHref('data:text/html,<script>alert(1)</script>'), '#');
  assert.equal(safeExternalHref('vbscript:msgbox(1)'), '#');
  assert.equal(safeExternalHref(''), '#');
});

test('generateOrderId produces NUVEM-XXXXXX format', () => {
  for (let i = 0; i < 10; i++) {
    assert.match(generateOrderId(), /^NUVEM-\d{6}$/);
  }
});

test('getPendingOrderDraft rejects tampered localStorage payloads', () => {
  const store = new Map<string, string>();
  const prev = (globalThis as { localStorage?: unknown }).localStorage;
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  try {
    // Malformed draftId
    store.set(
      PENDING_DRAFT_KEY,
      JSON.stringify({ draftId: 'BAD', game: 'freefire', playerId: '123456', packageId: 'ff-110' })
    );
    assert.equal(getPendingOrderDraft(), null);
    assert.equal(store.has(PENDING_DRAFT_KEY), false);

    // Tampered COP price
    store.set(
      PENDING_DRAFT_KEY,
      JSON.stringify({
        draftId: 'NUVEM-123456',
        game: 'freefire',
        playerId: '12345678',
        packageId: 'ff-110',
        packageName: '110 Diamantes',
        diamonds: 110,
        totalCOP: 1,
        totalUSD: 0.9,
        paymentMethodId: 'nequi',
        paymentMethodName: 'Nequi',
        country: 'CO',
        countryLabel: 'Colombia',
        createdAt: new Date().toISOString(),
      })
    );
    assert.equal(getPendingOrderDraft(), null);
    assert.equal(store.has(PENDING_DRAFT_KEY), false);

    // Tampered USD price
    store.set(
      PENDING_DRAFT_KEY,
      JSON.stringify({
        draftId: 'NUVEM-123456',
        game: 'freefire',
        playerId: '12345678',
        packageId: 'ff-110',
        packageName: '110 Diamantes',
        diamonds: 110,
        totalCOP: 3000,
        totalUSD: 0.01,
        paymentMethodId: 'binance',
        paymentMethodName: 'Binance',
        country: 'MX',
        countryLabel: 'México',
        createdAt: new Date().toISOString(),
      })
    );
    assert.equal(getPendingOrderDraft(), null);

    // Disallowed payment method for Mexico (Nequi is CO-only)
    store.set(
      PENDING_DRAFT_KEY,
      JSON.stringify({
        draftId: 'NUVEM-123456',
        game: 'freefire',
        playerId: '12345678',
        packageId: 'ff-110',
        packageName: '110 Diamantes',
        diamonds: 110,
        totalCOP: 3000,
        totalUSD: 0.9,
        paymentMethodId: 'nequi',
        paymentMethodName: 'Nequi',
        country: 'MX',
        countryLabel: 'México',
        createdAt: new Date().toISOString(),
      })
    );
    assert.equal(getPendingOrderDraft(), null);

    // Legacy US country migrates safely to OTHER
    store.set(
      PENDING_DRAFT_KEY,
      JSON.stringify({
        draftId: 'NUVEM-222333',
        game: 'freefire',
        playerId: '12345678',
        packageId: 'ff-110',
        packageName: '110 Diamantes',
        diamonds: 110,
        totalCOP: 3000,
        totalUSD: 0.9,
        paymentMethodId: 'binance',
        paymentMethodName: 'Binance',
        country: 'US',
        countryLabel: 'Estados Unidos',
        createdAt: new Date().toISOString(),
      })
    );
    const migrated = getPendingOrderDraft();
    assert.ok(migrated);
    assert.equal(migrated.country, 'OTHER');
    assert.equal(migrated.countryLabel, 'Otro');

    // Malformed JSON & oversized payload
    store.set(PENDING_DRAFT_KEY, '{invalid-json');
    assert.equal(getPendingOrderDraft(), null);
    store.set(PENDING_DRAFT_KEY, 'x'.repeat(5000));
    assert.equal(getPendingOrderDraft(), null);

    savePendingOrderDraft({
      draftId: 'NUVEM-654321',
      game: 'freefire',
      playerId: '12345678',
      packageId: 'ff-110',
      packageName: '110 Diamantes',
      diamonds: 110,
      totalCOP: 3000,
      totalUSD: 0.9,
      paymentMethodId: 'binance',
      paymentMethodName: 'Binance',
      country: 'MX',
      countryLabel: 'México',
      createdAt: new Date().toISOString(),
    });
    const loaded = getPendingOrderDraft();
    assert.ok(loaded);
    assert.equal(loaded.draftId, 'NUVEM-654321');
    assert.equal(loaded.country, 'MX');
    clearPendingOrderDraft();
    assert.equal(getPendingOrderDraft(), null);
  } finally {
    (globalThis as { localStorage?: unknown }).localStorage = prev;
  }
});

test('validatePlayerId accepts numeric Free Fire UIDs between 5 and 15 digits', () => {
  assert.equal(validatePlayerId('').isValid, false);
  assert.equal(validatePlayerId('   ').isValid, false);
  assert.equal(validatePlayerId('abc123456').isValid, false);
  assert.equal(validatePlayerId('1234').isValid, false);
  assert.equal(validatePlayerId('12345').isValid, true);
  assert.equal(validatePlayerId('1048291048').isValid, true);
  assert.equal(validatePlayerId('9963026037').isValid, true);
  assert.equal(validatePlayerId('1234567890123456').isValid, false);
});


test('buildWhatsAppOrderMessage and getCryptoWhatsAppLink target +57 301 420 0366 cleanly', () => {
  const msg = buildWhatsAppOrderMessage({
    orderId: 'NUVEM-902184',
    playerId: '9963026037',
    packageName: '500 Diamantes',
    totalLabel: 'US$ 4.15',
    paymentMethod: 'Binance',
    game: 'freefire',
    countryLabel: 'México',
    verifiedName: 'PlayerTest',
  });
  assert.ok(msg.includes('#NUVEM-902184'));
  assert.ok(msg.includes('9963026037'));
  assert.ok(msg.includes('México'));
  assert.ok(msg.includes('US$ 4.15'));
  assert.ok(msg.includes('PlayerTest'));

  const waLink = getGeneralWhatsAppLink(msg);
  assert.ok(waLink.startsWith('https://wa.me/573014200366?text='));

  const cryptoLink = getCryptoWhatsAppLink({
    orderId: 'NUVEM-902184',
    packageName: '500 Diamantes',
    usdAmount: 4.15,
    countryLabel: 'México',
  });
  assert.ok(cryptoLink.startsWith('https://wa.me/573014200366?text='));
  assert.ok(decodeURIComponent(cryptoLink).includes('otra criptomoneda'));
  assert.ok(decodeURIComponent(cryptoLink).includes('US$ 4.15'));

  const robloxMsg = buildWhatsAppOrderMessage({
    orderId: 'NUVEM-123456',
    playerId: 'GamerPro_99',
    packageName: '400 Robux (+18)',
    totalLabel: '$ 14.800 COP',
    paymentMethod: 'Nequi',
    game: 'roblox',
    countryLabel: 'Colombia',
    robloxTwoFactor: false,
  });
  assert.ok(robloxMsg.includes('No (desactivada)'));
});

test('mailto helpers point to nuvemggshop@gmail.com', () => {
  const generalMailto = getSupportMailtoLink('Ayuda Nuvem', 'Hola equipo');
  assert.ok(generalMailto.startsWith('mailto:nuvemggshop@gmail.com'));
  const orderMailto = generateOrderMailtoLink({
    orderId: 'NUVEM-902184',
    playerId: '1048291048',
    packageName: '500 Diamantes',
    totalLabel: '$ 14.000 COP',
    countryLabel: 'Colombia',
  });
  assert.ok(orderMailto.startsWith('mailto:nuvemggshop@gmail.com'));
  assert.ok(orderMailto.includes('NUVEM-902184'));
});

test('Robux, Telegram Stars, Discord, and Social packages remain intact', () => {
  assert.equal(ROBLOX_PACKAGES.length, 6);
  assert.equal(TELEGRAM_PACKAGES.length, 6);
  assert.equal(DISCORD_PACKAGES.length, 2);
  assert.equal(SOCIAL_PACKAGES.length, 4);
  assert.equal(findPackageByGameAndId('freefire', 'ff-100'), null);
  assert.equal(findPackageByGameAndId('freefire', 'ff-pass'), null);
  assert.equal(getPackageLabel(SOCIAL_PACKAGES[0], 'social'), 'Netflix Estándar');
});

test('payment methods use cropped local Binance QR and filter Nequi/Bancolombia to Colombia only', () => {
  assert.deepEqual(PAYMENT_METHODS.map((m) => m.id), ['nequi', 'bancolombia', 'binance']);
  assert.deepEqual(getPaymentMethodsForCountry('CO').map((m) => m.id), ['nequi', 'bancolombia', 'binance']);
  assert.deepEqual(getPaymentMethodsForCountry('MX').map((m) => m.id), ['binance']);
  assert.deepEqual(getPaymentMethodsForCountry('OTHER').map((m) => m.id), ['binance']);
  const binance = PAYMENT_METHODS.find((m) => m.id === 'binance');
  assert.ok(binance);
  assert.equal(binance.qrImage, '/images/binance-qr.png');
  assert.equal(IMAGES.binanceQr, '/images/binance-qr.png');
  assert.equal(binance.appUrl, 'https://app.binance.com/uni-qr/SP2gyQcH');
});

test('validateAccount validates all supported catalog platforms', () => {
  assert.equal(validateAccount('freefire', '1048291048').isValid, true);
  assert.equal(validateAccount('freefire', 'abc').isValid, false);
  assert.equal(validateAccount('roblox', 'GamerPro_99').isValid, true);
  assert.equal(validateAccount('roblox', 'ab').isValid, false);
  assert.equal(validateAccount('telegram', '@nuvem_user').isValid, true);
  assert.equal(validateAccount('telegram', '@ab').isValid, false);
  assert.equal(validateAccount('discord', 'discord.gg/nuvem').isValid, true);
  assert.equal(validateAccount('discord', 'ab').isValid, false);
  assert.equal(validateAccount('social', 'cliente@gmail.com').isValid, true);
  assert.equal(validateAccount('social', 'ab').isValid, false);
});

test('Roblox without 2FA restricts purchases strictly to 400 Robux', () => {
  assert.equal(validateRobloxTwoFactorSelection('robux-400', null).isValid, false);
  assert.equal(validateRobloxTwoFactorSelection('robux-400', false).isValid, true);
  for (const pkg of ROBLOX_PACKAGES) {
    assert.equal(validateRobloxTwoFactorSelection(pkg.id, true).isValid, true);
    if (pkg.id !== 'robux-400') {
      const res = validateRobloxTwoFactorSelection(pkg.id, false);
      assert.equal(res.isValid, false);
      assert.equal(res.reason, 'requires_400_only');
    }
  }
});

test('every t("...") text in the source has an English translation', () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, f.name);
      if (f.isDirectory()) walk(p);
      else if (/\.tsx$/.test(f.name)) files.push(p);
    }
  };
  walk(new URL('..', import.meta.url).pathname);
  const re = /\bt\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g;
  const missing: string[] = [];
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(re)) {
      const key = (m[1] ?? m[2]).replace(/\\'/g, "'");
      if (!(key in EN)) missing.push(key);
    }
  }
  assert.deepEqual(missing, []);
});

test('imageCompression helpers validate magic bytes and preserve aspect ratio', () => {
  const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const jpgHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const webpHeader = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const pdfHeader = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0, 0, 0, 0]);

  assert.equal(isAllowedImageMagicBytes(pngHeader), true);
  assert.equal(isAllowedImageMagicBytes(jpgHeader), true);
  assert.equal(isAllowedImageMagicBytes(webpHeader), true);
  assert.equal(isAllowedImageMagicBytes(pdfHeader), false);
  assert.equal(isAllowedImageMagicBytes(new Uint8Array([1, 2, 3])), false);

  assert.deepEqual(computeTargetDimensions(800, 600, 1600), { width: 800, height: 600 });
  assert.deepEqual(computeTargetDimensions(3200, 1600, 1600), { width: 1600, height: 800 });
  assert.deepEqual(computeTargetDimensions(1000, 4000, 1600), { width: 400, height: 1600 });
  assert.deepEqual(computeTargetDimensions(0, -10, 1600), { width: 1, height: 1 });
});

test('route helpers resolve tabs, /programa, and fallback paths consistently', () => {
  assert.equal(isProgramPath('/programa'), true);
  assert.equal(isProgramPath('/programa/'), true);
  assert.equal(isProgramPath('/'), false);
  assert.equal(resolveRouteMeta('/programa').title, 'Programa de Colaboradores | Nuvem Shop');
  assert.equal(resolveRouteMeta('/ruta-inexistente').path, '/');
  assert.equal(getRoutePathForTab('freefire'), '/diamantes-free-fire');
  assert.equal(getRoutePathForTab('roblox'), '/robux-roblox');
  assert.equal(getRoutePathForTab('telegram'), '/telegram');
  assert.equal(getRoutePathForTab('discord'), '/discord');
  assert.equal(getRoutePathForTab('social', 'netflix'), '/netflix');
  assert.equal(getRoutePathForTab('social', 'capcut'), '/capcut');
});

test('buildWhatsAppOrderMessage formats all 5 catalog platforms cleanly', () => {
  const cases: Array<{ game: 'freefire' | 'roblox' | 'telegram' | 'discord' | 'social'; label: string }> = [
    { game: 'freefire', label: 'Free Fire' },
    { game: 'roblox', label: 'Roblox' },
    { game: 'telegram', label: 'Telegram' },
    { game: 'discord', label: 'Discord' },
    { game: 'social', label: 'Social' },
  ];
  for (const c of cases) {
    const msg = buildWhatsAppOrderMessage({
      orderId: 'NUVEM-100001',
      playerId: c.game === 'freefire' ? '123456789' : 'user_test@mail.com',
      packageName: 'Test Pack',
      totalLabel: '$ 14.000 COP',
      paymentMethod: 'Binance',
      game: c.game,
      countryLabel: 'Colombia',
    });
    assert.ok(msg.includes(`Juego: ${c.label}`));
    assert.ok(msg.includes('#NUVEM-100001'));
  }
});
