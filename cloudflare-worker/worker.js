/**
 * Proxy serverless para verificacion de IDs de Free Fire (Cloudflare Workers).
 *
 * Variables y bindings requeridos en Cloudflare:
 * - Variable (Text): ALLOWED_ORIGINS
 * - KV binding:      FF_RL  -> namespace "ff-ratelimit"
 */

const CONFIG = {
  auraBaseUrl: 'https://auraffxserverinfocheckerapi.onrender.com',
  // ASUMIDO: timeout de 70s para cubrir cold start de Render (~60s).
  timeoutMs: 70000,
  // ASUMIDO: reintentos ante HTTP 429 del proveedor (2 reintentos cada 3s).
  retryDelay429Ms: 3000,
  maxRetries429: 2,
  cacheTtlSec: 600,
  rateLimitMax: 10,
  rateLimitWindowSec: 60,
  // ASUMIDO: KV exige expirationTtl minimo de 60s en Cloudflare.
  kvTtlSec: 70,
  uidRegex: /^\d{5,15}$/,
  cacheKeyBase: 'https://ff-verifier-cache.internal/v1/player',
};

const PROVEEDORES = [
  {
    nombre: 'AuraFFX',
    buildUrl: (uid) => `${CONFIG.auraBaseUrl}/api/player?uid=${encodeURIComponent(uid)}`,
    headers: () => ({ Accept: 'application/json' }),
  },
];

function escapeHtml(value) {
  // ASUMIDO: escapa caracteres HTML especiales en el nombre devuelto.
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function parseAllowedOrigins(rawOrigins) {
  const allowed = new Set();
  if (typeof rawOrigins !== 'string' || !rawOrigins.trim()) return allowed;

  for (const part of rawOrigins.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        allowed.add(parsed.origin);
      }
    } catch {
      // Ignora entradas invalidas para no abrir CORS accidentalmente.
    }
  }
  return allowed;
}

export function resolveCorsOrigin(requestOrigin, allowedOrigins) {
  if (!requestOrigin) {
    // ASUMIDO: peticiones sin cabecera Origin (ej. curl directo) siguen permitidas sin headers CORS.
    return { allowed: true, headerValue: null };
  }
  if (allowedOrigins.has(requestOrigin)) {
    return { allowed: true, headerValue: requestOrigin };
  }
  return { allowed: false, headerValue: null };
}

function buildHeaders(corsOrigin) {
  const headers = new Headers({
    // ASUMIDO: cabeceras base para evitar mezcla de cache CORS y sniffing MIME.
    Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff',
  });
  if (corsOrigin) {
    headers.set('Access-Control-Allow-Origin', corsOrigin);
    headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Accept, Content-Type');
    headers.set('Access-Control-Max-Age', '86400');
  }
  return headers;
}

function jsonResponse(body, status, { corsOrigin = null, cacheControl = 'no-store', extraHeaders = {} } = {}) {
  const headers = buildHeaders(corsOrigin);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', cacheControl);
  for (const [key, value] of Object.entries(extraHeaders)) {
    headers.set(key, String(value));
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export function validarUid(rawUid) {
  if (typeof rawUid !== 'string') return null;
  const trimmed = rawUid.trim();
  return CONFIG.uidRegex.test(trimmed) ? trimmed : null;
}

export function normalizarPerfil(data) {
  if (!data || typeof data !== 'object') return null;
  if (data.success === false) return null;

  const player = data.player && typeof data.player === 'object' ? data.player : null;
  const nombreRaw = (player && player.name) || data.name;
  const nombreTrim = typeof nombreRaw === 'string' ? nombreRaw.trim() : '';
  if (!nombreTrim) return null;

  const regionRaw = (player && (player.region_name || player.region)) || '';
  // ASUMIDO: valor por defecto cuando AuraFFX omite region_name y region.
  const region = typeof regionRaw === 'string' && regionRaw.trim() ? regionRaw.trim() : 'No indicada';

  const levelRaw = player && player.level !== undefined && player.level !== null
    ? player.level
    : undefined;
  // ASUMIDO: null cuando AuraFFX omite level.
  const level = levelRaw !== undefined && levelRaw !== '' ? levelRaw : null;

  return {
    ok: true,
    nombre: escapeHtml(nombreTrim),
    region,
    level,
  };
}

function getClientIp(request) {
  // ASUMIDO: fallback "unknown" solo si no llega CF-Connecting-IP (pruebas locales).
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

export async function checkRateLimit(kv, ip, ctx, nowMs) {
  const windowMs = CONFIG.rateLimitWindowSec * 1000;
  const bucket = Math.floor(nowMs / windowMs);
  const retryAfterSec = Math.max(1, Math.ceil(((bucket + 1) * windowMs - nowMs) / 1000));

  // ASUMIDO: si el binding FF_RL no esta disponible o falla, no bloquea el servicio.
  if (!kv || typeof kv.get !== 'function' || typeof kv.put !== 'function') {
    return { allowed: true };
  }

  const key = `rl:${ip}:${bucket}`;
  let current = 0;

  try {
    const raw = await kv.get(key);
    const parsed = Number.parseInt(raw || '0', 10);
    current = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return { allowed: true };
  }

  if (current >= CONFIG.rateLimitMax) {
    return {
      allowed: false,
      retryAfterSec,
    };
  }

  const writePromise = kv
    .put(key, String(current + 1), { expirationTtl: CONFIG.kvTtlSec })
    .catch(() => {});

  if (ctx && typeof ctx.waitUntil === 'function') {
    ctx.waitUntil(writePromise);
  } else {
    await writePromise;
  }

  return { allowed: true };
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchConTimeout(fetchImpl, url, headers, timeoutMs) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timerId);
  }
}

export async function consultarProveedor(uid, deps = {}) {
  const fetchImpl = deps.fetchImpl || fetch;
  const sleepImpl = deps.sleepImpl || defaultSleep;
  const timeoutMs = deps.timeoutMs ?? CONFIG.timeoutMs;
  const retryDelay429Ms = deps.retryDelay429Ms ?? CONFIG.retryDelay429Ms;
  const maxRetries429 = deps.maxRetries429 ?? CONFIG.maxRetries429;

  const proveedor = PROVEEDORES[0];
  const url = proveedor.buildUrl(uid);
  const headers = proveedor.headers();
  let reintentos429 = 0;

  while (true) {
    let response;
    try {
      response = await fetchConTimeout(fetchImpl, url, headers, timeoutMs);
    } catch (err) {
      const isAbort = err && err.name === 'AbortError';
      return {
        ok: false,
        status: 502,
        error: isAbort
          ? 'El proveedor tardó demasiado en responder.'
          : 'Error de conexión con el proveedor.',
      };
    }

    if (response.status === 429) {
      if (reintentos429 < maxRetries429) {
        reintentos429 += 1;
        await sleepImpl(retryDelay429Ms);
        continue;
      }
      // ASUMIDO: devuelve 502 si se agotan reintentos del proveedor para diferenciarlo del 429 de rate limit propio.
      return {
        ok: false,
        status: 502,
        error: 'El proveedor está saturado en este momento. Intenta en unos segundos.',
      };
    }

    if (response.status >= 500) {
      return {
        ok: false,
        status: 502,
        error: 'El proveedor no está disponible en este momento.',
      };
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || (payload && payload.success === false)) {
      return {
        ok: false,
        status: 404,
        error: 'No encontramos una cuenta con ese ID.',
      };
    }

    const normalizado = normalizarPerfil(payload);
    if (!normalizado) {
      return {
        ok: false,
        status: 404,
        error: 'No encontramos información válida para ese ID.',
      };
    }

    return { ok: true, data: normalizado };
  }
}

function getEdgeCache(deps) {
  if (deps && deps.cacheImpl !== undefined) return deps.cacheImpl;
  return typeof caches !== 'undefined' && caches.default ? caches.default : null;
}

export async function handleRequest(request, env = {}, ctx = null, deps = {}) {
  const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);
  const requestOrigin = request.headers.get('Origin');
  const cors = resolveCorsOrigin(requestOrigin, allowedOrigins);

  if (!cors.allowed) {
    return jsonResponse(
      { ok: false, error: 'Origen no autorizado.' },
      403,
      { corsOrigin: null },
    );
  }

  if (request.method === 'OPTIONS') {
    const headers = buildHeaders(cors.headerValue);
    return new Response(null, { status: 204, headers });
  }

  if (request.method !== 'GET') {
    // ASUMIDO: rechaza metodos distintos a GET y OPTIONS con 405.
    return jsonResponse(
      { ok: false, error: 'Método no permitido.' },
      405,
      { corsOrigin: cors.headerValue, extraHeaders: { Allow: 'GET, OPTIONS' } },
    );
  }

  const nowMs = deps.nowImpl ? deps.nowImpl() : Date.now();
  const rateLimit = await checkRateLimit(env.FF_RL, getClientIp(request), ctx, nowMs);
  if (!rateLimit.allowed) {
    return jsonResponse(
      { ok: false, error: 'Demasiadas consultas. Espera un momento e intenta de nuevo.' },
      429,
      {
        corsOrigin: cors.headerValue,
        extraHeaders: { 'Retry-After': rateLimit.retryAfterSec },
      },
    );
  }

  const url = new URL(request.url);
  const uid = validarUid(url.searchParams.get('uid'));
  if (!uid) {
    return jsonResponse(
      { ok: false, error: 'ID inválido. Debe contener solo dígitos, entre 5 y 15 números.' },
      400,
      { corsOrigin: cors.headerValue },
    );
  }

  // Clave de Cache API por UID (sin Origin ni query strings extra).
  const cache = getEdgeCache(deps);
  const cacheKey = new Request(`${CONFIG.cacheKeyBase}?uid=${encodeURIComponent(uid)}`, {
    method: 'GET',
  });

  if (cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const cachedPayload = await cached.json();
        return jsonResponse(cachedPayload, 200, {
          corsOrigin: cors.headerValue,
          cacheControl: `public, max-age=${CONFIG.cacheTtlSec}`,
          extraHeaders: { 'X-Cache': 'HIT' },
        });
      }
    } catch {
      // Si falla la lectura de cache, consulta directamente a AuraFFX.
    }
  }

  const outcome = await consultarProveedor(uid, deps);
  if (!outcome.ok) {
    return jsonResponse(
      { ok: false, error: outcome.error },
      outcome.status,
      {
        corsOrigin: cors.headerValue,
        cacheControl: 'no-store',
        extraHeaders: { 'X-Cache': 'MISS' },
      },
    );
  }

  if (cache) {
    const cacheableResponse = new Response(JSON.stringify(outcome.data), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=${CONFIG.cacheTtlSec}`,
      },
    });
    const putPromise = cache.put(cacheKey, cacheableResponse).catch(() => {});
    if (ctx && typeof ctx.waitUntil === 'function') {
      ctx.waitUntil(putPromise);
    } else {
      await putPromise;
    }
  }

  return jsonResponse(outcome.data, 200, {
    corsOrigin: cors.headerValue,
    cacheControl: `public, max-age=${CONFIG.cacheTtlSec}`,
    extraHeaders: { 'X-Cache': 'MISS' },
  });
}

export default {
  fetch(request, env, ctx) {
    return handleRequest(request, env, ctx);
  },
};
