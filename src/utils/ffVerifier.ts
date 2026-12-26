export const FF_VERIFIER_WORKER_URL = 'https://ff-worker.nuvemggshop.workers.dev';
export const FF_UID_REGEX = /^\d{5,15}$/;
export const FF_CACHE_TTL_MS = 10 * 60 * 1000;
export const FF_CACHE_PREFIX = 'nuvem_ff_verifier_v1:';
export const FF_TIMEOUT_MS = 75000;

export interface VerifiedFfProfile {
  uid: string;
  nombre: string;
  region: string;
  level: string | number | null;
  verifiedAt: string;
}

export type FfVerifyErrorKind =
  | 'validation'
  | 'not_found'
  | 'rate_limit'
  | 'forbidden'
  | 'network';

export type FfVerifyOutcome =
  | { ok: true; profile: VerifiedFfProfile; fromCache: boolean }
  | { ok: false; kind: FfVerifyErrorKind; message: string; retryAfterSec?: number };

export function sanitizeFfUid(value: string): string {
  return String(value || '').replace(/\D/g, '').slice(0, 15);
}

export function decodeHtmlEntities(value: string): string {
  // El Worker escapa & < > " ' en nombre; decodificamos solo para renderizar con nodos de texto seguros en React.
  return String(value)
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&');
}

export function getFfInitial(nombre: string): string {
  const chars = Array.from(String(nombre || '').trim());
  return chars.length > 0 ? chars[0].toUpperCase() : '?';
}

export function normalizeFfWorkerResponse(
  data: unknown,
  requestedUid: string,
  nowIso: string = new Date().toISOString()
): VerifiedFfProfile | null {
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  if (record.ok !== true) return null;

  const nombreRaw = typeof record.nombre === 'string' ? record.nombre : '';
  const nombre = decodeHtmlEntities(nombreRaw).trim();
  if (!nombre) return null;

  const regionRaw = typeof record.region === 'string' ? record.region.trim() : '';
  const region = regionRaw || 'No indicada';

  const rawLevel = record.level;
  const level =
    typeof rawLevel === 'number' || (typeof rawLevel === 'string' && rawLevel.trim() !== '')
      ? rawLevel
      : null;

  return {
    uid: String(requestedUid),
    nombre,
    region,
    level,
    verifiedAt: nowIso,
  };
}

export function isFfCacheFresh(
  record: unknown,
  nowMs: number = Date.now()
): record is VerifiedFfProfile {
  if (!record || typeof record !== 'object') return false;
  const candidate = record as Partial<VerifiedFfProfile>;
  if (!candidate.uid || !candidate.nombre || !candidate.verifiedAt) return false;
  const age = nowMs - Date.parse(candidate.verifiedAt);
  return Number.isFinite(age) && age >= 0 && age <= FF_CACHE_TTL_MS;
}

function readCachedProfile(uid: string): VerifiedFfProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(`${FF_CACHE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!isFfCacheFresh(parsed)) {
      window.sessionStorage.removeItem(`${FF_CACHE_PREFIX}${uid}`);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedProfile(profile: VerifiedFfProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`${FF_CACHE_PREFIX}${profile.uid}`, JSON.stringify(profile));
  } catch {
    // sessionStorage puede estar bloqueado en navegacion privada.
  }
}

export interface VerifyFfOptions {
  workerBaseUrl?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  useCache?: boolean;
}

export async function verifyFreeFireId(
  rawUid: string,
  options: VerifyFfOptions = {}
): Promise<FfVerifyOutcome> {
  const uid = sanitizeFfUid(rawUid);
  if (!FF_UID_REGEX.test(uid)) {
    return {
      ok: false,
      kind: 'validation',
      message: 'Ingresa un ID válido de 5 a 15 dígitos para verificar.',
    };
  }

  const useCache = options.useCache !== false;
  if (useCache) {
    const cached = readCachedProfile(uid);
    if (cached) {
      return { ok: true, profile: cached, fromCache: true };
    }
  }

  const baseUrl = (options.workerBaseUrl || FF_VERIFIER_WORKER_URL).replace(/\/+$/, '');
  const timeoutMs = options.timeoutMs ?? FF_TIMEOUT_MS;
  const fetchImpl = options.fetchImpl ?? fetch;

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetchImpl(`${baseUrl}/?uid=${encodeURIComponent(uid)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      kind: 'network',
      message: isAbort
        ? 'El servidor tardó demasiado en responder. Intenta de nuevo.'
        : 'No se pudo conectar con el verificador. Intenta de nuevo en unos segundos.',
    };
  } finally {
    clearTimeout(timerId);
  }

  let payload: Record<string, unknown> | null = null;
  try {
    const json = await response.json();
    if (json && typeof json === 'object') {
      payload = json as Record<string, unknown>;
    }
  } catch {
    payload = null;
  }

  if (response.status === 429) {
    const retryAfter = Number.parseInt(response.headers.get('Retry-After') || '', 10);
    if (Number.isFinite(retryAfter) && retryAfter > 0) {
      return {
        ok: false,
        kind: 'rate_limit',
        retryAfterSec: retryAfter,
        message: 'Has hecho demasiadas consultas. Espera {seconds} segundos e intenta de nuevo.',
      };
    }
    return {
      ok: false,
      kind: 'rate_limit',
      message: 'Has hecho demasiadas consultas. Espera un momento e intenta de nuevo.',
    };
  }

  if (response.status === 400) {
    return {
      ok: false,
      kind: 'validation',
      message: 'Ingresa un ID válido de 5 a 15 dígitos para verificar.',
    };
  }

  if (response.status === 403) {
    return {
      ok: false,
      kind: 'forbidden',
      message: 'Este dominio no está autorizado para consultar el verificador.',
    };
  }

  if (response.status === 404) {
    return {
      ok: false,
      kind: 'not_found',
      message: 'No encontramos una cuenta con ese ID. Revisa los dígitos.',
    };
  }

  if (!response.ok || !payload || payload.ok !== true) {
    return {
      ok: false,
      kind: 'network',
      message: 'No se pudo conectar con el verificador. Intenta de nuevo en unos segundos.',
    };
  }

  const profile = normalizeFfWorkerResponse(payload, uid);
  if (!profile) {
    return {
      ok: false,
      kind: 'not_found',
      message: 'No encontramos una cuenta con ese ID. Revisa los dígitos.',
    };
  }

  if (useCache) {
    writeCachedProfile(profile);
  }

  return { ok: true, profile, fromCache: false };
}
