import type {
  DiamondPackage,
  PaymentMethod,
  CatalogTab,
  PendingOrderDraft,
  CountryCode,
} from '../types/store.ts';
import { IMAGES } from '../config/images.ts';

export const OFFICIAL_PHONE = '573014200366';
export const OFFICIAL_PHONE_FORMATTED = '+57 301 420 0366';
export const OFFICIAL_SUPPORT_EMAIL = 'nuvemggshop@gmail.com';

// Diamantes Free Fire (total con bono Garena incluido): precios en COP (Colombia), MXN (redondeado desde COP) y USD (Otro).
export const DIAMOND_PACKAGES: DiamondPackage[] = [
  { id: 'ff-110',  diamonds: 110,  bonusDiamonds: 10,  priceCOP: 3000,   priceUSD: 0.9,  tag: 'Para empezar', tagTone: 'popular', incentive: 'Ideal para empezar', image: IMAGES.diamondPacks['ff-110'] },
  { id: 'ff-341',  diamonds: 341,  bonusDiamonds: 31,  priceCOP: 8000,   priceUSD: 2.4,  tag: 'Favorito',     tagTone: 'fav',     incentive: 'Ideal para eventos', image: IMAGES.diamondPacks['ff-341'] },
  { id: 'ff-572',  diamonds: 572,  bonusDiamonds: 52,  priceCOP: 14000,  priceUSD: 4.15, tag: 'Más comprado', tagTone: 'hot',     incentive: 'El más pedido hoy', image: IMAGES.diamondPacks['ff-572'] },
  { id: 'ff-1166', diamonds: 1166, bonusDiamonds: 106, priceCOP: 28000,  priceUSD: 8.3,  tag: 'Top ventas',   tagTone: 'popular', highlight: true, incentive: 'Favorito gamers', image: IMAGES.diamondPacks['ff-1166'] },
  { id: 'ff-2398', diamonds: 2398, bonusDiamonds: 218, priceCOP: 56000,  priceUSD: 16.5, tag: 'Ahorras más',  tagTone: 'value',   incentive: 'Ahorro extra', image: IMAGES.diamondPacks['ff-2398'] },
  { id: 'ff-6160', diamonds: 6160, bonusDiamonds: 560, priceCOP: 130000, priceUSD: 40,   tag: 'Mejor valor',  tagTone: 'value',   incentive: 'Máximo ahorro', image: IMAGES.diamondPacks['ff-6160'] },
];

export const ROBLOX_PACKAGES: DiamondPackage[] = [
  { id: 'robux-200',  diamonds: 200,  priceCOP: 7400,   tag: 'Para empezar', tagTone: 'popular', incentive: 'Válido +18 y -18', image: IMAGES.robux },
  { id: 'robux-400',  diamonds: 400,  priceCOP: 14800,  tag: 'Popular',      tagTone: 'popular', incentive: 'Válido +18 y -18', image: IMAGES.robux },
  { id: 'robux-800',  diamonds: 800,  priceCOP: 29600,  tag: 'Más comprado', tagTone: 'hot', highlight: true, incentive: 'El más pedido hoy', image: IMAGES.robux },
  { id: 'robux-1700', diamonds: 1700, priceCOP: 61000,  tag: 'Favorito',     tagTone: 'fav', incentive: 'Para gamepasses', image: IMAGES.robux },
  { id: 'robux-2000', diamonds: 2000, priceCOP: 66500,  tag: 'Ahorras más',  tagTone: 'value', incentive: 'Mejor precio x Robux', image: IMAGES.robux },
  { id: 'robux-4500', diamonds: 4500, priceCOP: 148000, tag: 'Mejor valor',  tagTone: 'value', incentive: 'Válido +18 y -18', image: IMAGES.robux },
];

export const TELEGRAM_PACKAGES: DiamondPackage[] = [
  { id: 'tg-100',   diamonds: 100,   priceCOP: 7000,   tag: 'Para empezar', tagTone: 'popular', incentive: 'Entrega rápida', image: IMAGES.telegramStars },
  { id: 'tg-250',   diamonds: 250,   priceCOP: 17000,  tag: 'Favorito',     tagTone: 'fav',     incentive: 'Para regalos y bots', image: IMAGES.telegramStars },
  { id: 'tg-500',   diamonds: 500,   priceCOP: 34000,  tag: 'Más comprado', tagTone: 'hot',     highlight: true, incentive: 'El más pedido hoy', image: IMAGES.telegramStars },
  { id: 'tg-1000',  diamonds: 1000,  priceCOP: 68000,  tag: 'Popular',      tagTone: 'popular', incentive: 'Entrega segura', image: IMAGES.telegramStars },
  { id: 'tg-2500',  diamonds: 2500,  priceCOP: 170000, tag: 'Ahorras más',  tagTone: 'value',   incentive: 'Para creadores', image: IMAGES.telegramStars },
  { id: 'tg-10000', diamonds: 10000, priceCOP: 680000, tag: 'Mejor valor',  tagTone: 'value',   incentive: 'Paquete máximo', image: IMAGES.telegramStars },
];

export const DISCORD_PACKAGES: DiamondPackage[] = [
  {
    id: 'discord-boost-14',
    diamonds: 0,
    priceCOP: 12000,
    tag: 'Discord',
    title: 'Server Boost 14 x 1 Mes',
    subtitle: 'Impulso nivel 3 para tu servidor',
    incentive: '14 Boosts durante 1 mes',
    displayName: 'Server Boost 14 x 1 Mes',
    highlight: true,
    image: IMAGES.discordLogo,
  },
  {
    id: 'discord-selfbot-code',
    diamonds: 0,
    priceCOP: 30000,
    tag: 'Discord',
    title: 'Discord Tool Self-Bot Code',
    subtitle: 'Código y herramienta digital',
    incentive: 'Entrega digital directa',
    displayName: 'Discord Tool Self-Bot Code',
    image: IMAGES.discordLogo,
  },
];

export const SOCIAL_PACKAGES: DiamondPackage[] = [
  {
    id: 'netflix-estandar',
    diamonds: 0,
    priceCOP: 14000,
    tag: 'Netflix',
    title: 'Estándar',
    subtitle: 'Planes de entretenimiento',
    incentive: 'Activación rápida',
    displayName: 'Netflix Estándar',
    image: IMAGES.netflix,
  },
  {
    id: 'netflix-premium',
    diamonds: 0,
    priceCOP: 28000,
    tag: 'Netflix',
    title: 'Premium',
    subtitle: 'Planes de entretenimiento',
    incentive: 'Más pedido - Ultra HD',
    displayName: 'Netflix Premium',
    highlight: true,
    image: IMAGES.netflix,
  },
  {
    id: 'capcut-estandar',
    diamonds: 0,
    priceCOP: 20000,
    tag: 'CapCut',
    title: 'Estándar',
    subtitle: 'Herramientas para crear contenido',
    incentive: 'Activación rápida',
    displayName: 'CapCut Estándar',
    image: IMAGES.capcut,
  },
  {
    id: 'capcut-pro',
    diamonds: 0,
    priceCOP: 40000,
    tag: 'CapCut',
    title: 'Pro',
    subtitle: 'Herramientas para crear contenido',
    incentive: 'Favorito creadores',
    displayName: 'CapCut Pro',
    image: IMAGES.capcut,
  },
];

export interface GameInfo {
  name: string;
  unit: string;
  unitLower: string;
  accountShort: string;
  accountLabel: string;
  placeholder: string;
}

export const GAME_INFO: Record<CatalogTab, GameInfo> = {
  freefire: {
    name: 'Free Fire',
    unit: 'Diamantes',
    unitLower: 'diamantes',
    accountShort: 'UID',
    accountLabel: 'ID de Jugador (UID)',
    placeholder: 'Ingresa tu ID de Free Fire',
  },
  roblox: {
    name: 'Roblox',
    unit: 'Robux',
    unitLower: 'Robux',
    accountShort: 'Usuario',
    accountLabel: 'Usuario de Roblox',
    placeholder: 'Ingresa tu usuario de Roblox',
  },
  telegram: {
    name: 'Telegram',
    unit: 'Estrellas',
    unitLower: 'estrellas',
    accountShort: 'Usuario',
    accountLabel: 'Usuario de Telegram',
    placeholder: 'Ej: @tuusuario',
  },
  discord: {
    name: 'Discord',
    unit: 'Servicio',
    unitLower: 'servicios',
    accountShort: 'Discord',
    accountLabel: 'Usuario o enlace de servidor Discord',
    placeholder: 'Ej: tuusuario o discord.gg/tuserver',
  },
  social: {
    name: 'Social',
    unit: 'Plan',
    unitLower: 'planes',
    accountShort: 'Contacto',
    accountLabel: 'Correo electrónico de entrega',
    placeholder: 'Ej: tucorreo@gmail.com',
  },
};

export function findPackageByGameAndId(game: CatalogTab, packageId: string): DiamondPackage | null {
  if (game === 'freefire') return DIAMOND_PACKAGES.find((p) => p.id === packageId) ?? null;
  if (game === 'roblox') return ROBLOX_PACKAGES.find((p) => p.id === packageId) ?? null;
  if (game === 'telegram') return TELEGRAM_PACKAGES.find((p) => p.id === packageId) ?? null;
  if (game === 'discord') return DISCORD_PACKAGES.find((p) => p.id === packageId) ?? null;
  if (game === 'social') return SOCIAL_PACKAGES.find((p) => p.id === packageId) ?? null;
  return null;
}

export function findPaymentMethodById(paymentMethodId: string): PaymentMethod | null {
  return PAYMENT_METHODS.find((m) => m.id === paymentMethodId) ?? null;
}

export function getPackageLabel(pkg: DiamondPackage, tab: CatalogTab): string {
  if (pkg.displayName) return pkg.displayName;
  return `${formatNumber(pkg.diamonds)} ${GAME_INFO[tab].unit}`;
}

export function validateRobloxUsername(user: string): { isValid: boolean; error?: string } {
  const trimmed = user.trim();
  if (!trimmed) return { isValid: false, error: 'Por favor ingresa tu usuario de Roblox' };
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(trimmed)) {
    return { isValid: false, error: 'El usuario de Roblox debe tener 3 a 20 caracteres (letras, números o _)' };
  }
  return { isValid: true };
}

export function validateTelegramUsername(user: string): { isValid: boolean; error?: string } {
  const trimmed = user.trim();
  if (!trimmed) return { isValid: false, error: 'Por favor ingresa tu usuario de Telegram' };
  const cleanHandle = trimmed.startsWith('@') ? trimmed.slice(1) : trimmed;
  if (!/^[a-zA-Z0-9_]{4,32}$/.test(cleanHandle)) {
    return { isValid: false, error: 'El usuario de Telegram debe tener 4 a 32 caracteres (@usuario)' };
  }
  return { isValid: true };
}

export function validateDiscordContact(contact: string): { isValid: boolean; error?: string } {
  const trimmed = contact.trim();
  if (!trimmed) return { isValid: false, error: 'Por favor ingresa tu usuario de Discord o enlace del servidor' };
  if (trimmed.length < 3 || trimmed.length > 120) {
    return { isValid: false, error: 'Ingresa un usuario de Discord o invitación válida (3 a 120 caracteres)' };
  }
  return { isValid: true };
}

export function validateSocialContact(contact: string): { isValid: boolean; error?: string } {
  const trimmed = contact.trim();
  if (!trimmed) return { isValid: false, error: 'Por favor ingresa tu correo o contacto de entrega' };
  if (trimmed.length < 4) {
    return { isValid: false, error: 'Ingresa un correo o contacto válido (mínimo 4 caracteres)' };
  }
  return { isValid: true };
}

export function validatePlayerId(id: string): { isValid: boolean; error?: string } {
  const trimmed = id.trim();
  if (!trimmed) return { isValid: false, error: 'Por favor ingresa tu ID' };
  if (!/^\d+$/.test(trimmed)) return { isValid: false, error: 'El ID de jugador solo debe contener números' };
  if (trimmed.length < 5 || trimmed.length > 15) {
    return { isValid: false, error: 'El ID debe tener entre 5 y 15 dígitos' };
  }
  return { isValid: true };
}

export function validateAccount(game: CatalogTab, id: string): { isValid: boolean; error?: string } {
  if (game === 'roblox') return validateRobloxUsername(id);
  if (game === 'telegram') return validateTelegramUsername(id);
  if (game === 'discord') return validateDiscordContact(id);
  if (game === 'social') return validateSocialContact(id);
  return validatePlayerId(id);
}

export const ROBLOX_NO_2FA_ALLOWED_PACKAGE_ID = 'robux-400';

export function validateRobloxTwoFactorSelection(
  packageId: string | null | undefined,
  robloxTwoFactor: boolean | null | undefined
): { isValid: boolean; reason?: 'missing' | 'requires_400_only'; error?: string } {
  if (typeof robloxTwoFactor !== 'boolean') {
    return {
      isValid: false,
      reason: 'missing',
      error: 'Por favor indica si tienes la verificación en dos pasos activada en Roblox',
    };
  }
  if (robloxTwoFactor === false && packageId !== ROBLOX_NO_2FA_ALLOWED_PACKAGE_ID) {
    return {
      isValid: false,
      reason: 'requires_400_only',
      error:
        'Sin verificación en dos pasos activada solo puedes comprar el paquete de 400 Robux. Si eliges otro paquete debes activarla o cambiar a 400 Robux.',
    };
  }
  return { isValid: true };
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'nequi',
    name: 'Nequi',
    shortDesc: 'Colombia · Transferencia directa',
    badge: 'Disponible',
    colorHex: '#8B5CF6',
    instructions: 'Transfiere a la cuenta de Nequi 301 688 6549 a nombre de Juan Jaramillo y envía tu comprobante por WhatsApp.',
    identifier: '301 688 6549',
    accountHolder: 'Juan Jaramillo',
    comingSoon: false,
    iconName: 'Smartphone',
  },
  {
    id: 'bancolombia',
    name: 'Bancolombia',
    shortDesc: 'Colombia · De Bancolombia a Nequi',
    badge: 'Disponible',
    colorHex: '#FACC15',
    instructions: 'Desde tu app Bancolombia o A la Mano envía directamente a nuestro Nequi 301 688 6549 a nombre de Juan Jaramillo.',
    identifier: '301 688 6549',
    accountHolder: 'Juan Jaramillo',
    steps: [
      'Abre tu app Bancolombia o Bancolombia A la Mano e inicia sesión.',
      'Entra a "Transferir dinero" y selecciona "A Nequi" (o "Otros bancos / Transfiya").',
      'Ingresa el número Nequi 301 688 6549 a nombre de Juan Jaramillo y envía el monto exacto.',
      'Toma captura del comprobante y cárgala abajo para ir directo a WhatsApp.',
    ],
    comingSoon: false,
    iconName: 'Building2',
  },
  {
    id: 'binance',
    name: 'Binance',
    shortDesc: 'Todo LATAM · USDT / Cripto QR',
    badge: 'Disponible',
    colorHex: '#F59E0B',
    instructions: 'Escanea nuestro QR de Binance Pay o toca "Open App" para abrir directamente el pago en Binance.',
    identifier: 'Binance Pay QR',
    qrImage: IMAGES.binanceQr,
    appUrl: 'https://app.binance.com/uni-qr/SP2gyQcH',
    steps: [
      'Toca "Open App" para abrir Binance directamente (o entra a Binance Pay > Escanear).',
      'Escanea el código QR o guarda la imagen para cargarla desde tu galería.',
      'Envía el valor exacto en USDT y envía la captura por WhatsApp.',
    ],
    comingSoon: false,
    iconName: 'Coins',
  },
];

export function getPaymentMethodsForCountry(country: CountryCode): PaymentMethod[] {
  if (country === 'CO') return PAYMENT_METHODS;
  return PAYMENT_METHODS.filter((m) => m.id === 'binance');
}

export function calculateOrderPricing(
  pkg: Pick<DiamondPackage, 'priceCOP' | 'priceUSD'>
): { finalCOP: number; finalUSD?: number } {
  return {
    finalCOP: pkg.priceCOP,
    finalUSD: pkg.priceUSD,
  };
}

export function formatCOP(amount: number): string {
  const formatted = new Intl.NumberFormat('es-CO', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amount);
  return `$ ${formatted} COP`;
}

export function formatUSD(amount: number): string {
  return `US$ ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const MXN_REFERENCE_RATE = 171;

export function formatMXNFromCOP(amountCOP: number, rate: number = MXN_REFERENCE_RATE): string {
  const mxn = Math.round(amountCOP / rate);
  const formatted = new Intl.NumberFormat('es-MX', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(mxn);
  return `$ ${formatted} MXN`;
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('es-CO').format(num);
}

export function generateOrderId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const num = 100000 + (buf[0] % 900000);
    return `NUVEM-${num}`;
  }
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `NUVEM-${randomPart}`;
}

export function safeExternalHref(url: string | undefined | null, fallback = '#'): string {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith('mailto:')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    return fallback;
  }
  return fallback;
}

export function getSupportMailtoLink(subject?: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  return `mailto:${OFFICIAL_SUPPORT_EMAIL}${query ? `?${query}` : ''}`;
}

export function generateOrderMailtoLink(order: {
  orderId: string;
  playerId?: string;
  packageName?: string;
  totalLabel?: string;
  countryLabel?: string;
}): string {
  const subject = `Soporte Nuvem Shop — Pedido #${order.orderId}`;
  const lines = [
    'Hola equipo de Nuvem Shop,',
    `Necesito ayuda con mi pedido #${order.orderId}.`,
    order.countryLabel ? `País: ${order.countryLabel}` : '',
    order.packageName ? `Producto: ${order.packageName}` : '',
    order.playerId ? `Cuenta / ID: ${order.playerId}` : '',
    order.totalLabel ? `Total: ${order.totalLabel}` : '',
  ].filter(Boolean);
  return getSupportMailtoLink(subject, lines.join('\n'));
}

export function buildWhatsAppOrderMessage(order: {
  orderId: string;
  playerId: string;
  packageName: string;
  totalLabel: string;
  paymentMethod: string;
  game: CatalogTab;
  countryLabel: string;
  verifiedName?: string;
  robloxTwoFactor?: boolean;
}): string {
  const g = GAME_INFO[order.game || 'freefire'];
  const lines = [
    `Hola Nuvem Shop, aquí está mi comprobante de pago:`,
    '',
    `Pedido: #${order.orderId}`,
    `Juego: ${g.name}`,
    `País: ${order.countryLabel}`,
    `Paquete: ${order.packageName}`,
    `ID / Cuenta: ${order.playerId}`,
    order.verifiedName ? `Nombre (beta): ${order.verifiedName}` : '',
    order.game === 'roblox' && typeof order.robloxTwoFactor === 'boolean'
      ? `Verificación 2 pasos (2FA): ${order.robloxTwoFactor ? 'Sí (activada)' : 'No (desactivada)'}`
      : '',
    `Total: ${order.totalLabel}`,
    `Método de pago: ${order.paymentMethod}`,
    '',
    'Comprobante: aquí adjunto la foto de mi pago.',
  ].filter((line, idx, arr) => {
    if (line !== '') return true;
    return arr[idx - 1] !== '';
  });
  return lines.join('\n');
}

export function getGeneralWhatsAppLink(message?: string): string {
  const text = message || 'Hola Nuvem Shop, necesito ayuda con mi pedido.';
  return `https://wa.me/${OFFICIAL_PHONE}?text=${encodeURIComponent(text)}`;
}

export function getCryptoWhatsAppLink(order: {
  orderId: string;
  packageName: string;
  usdAmount: number;
  countryLabel: string;
}): string {
  const msg = `Hola Nuvem Shop, quiero pagar mi pedido #${order.orderId} (${order.packageName} · ${formatUSD(order.usdAmount)}, ${order.countryLabel}) con otra criptomoneda distinta a USDT.`;
  return getGeneralWhatsAppLink(msg);
}

export const PENDING_DRAFT_KEY = 'nuvem_shop_pending_draft_v2';
const SAFE_DRAFT_ID_RE = /^NUVEM-\d{6}$/;

export function getPendingOrderDraft(): PendingOrderDraft | null {
  try {
    const raw = localStorage.getItem(PENDING_DRAFT_KEY);
    if (!raw || raw.length > 4096) return null;
    const parsed = JSON.parse(raw) as PendingOrderDraft;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.draftId !== 'string' ||
      !SAFE_DRAFT_ID_RE.test(parsed.draftId) ||
      typeof parsed.packageId !== 'string' ||
      typeof parsed.playerId !== 'string'
    ) {
      localStorage.removeItem(PENDING_DRAFT_KEY);
      return null;
    }
    const pkg = findPackageByGameAndId(parsed.game, parsed.packageId);
    if (!pkg) {
      localStorage.removeItem(PENDING_DRAFT_KEY);
      return null;
    }
    const currentPricing = calculateOrderPricing(pkg);
    if (
      currentPricing.finalCOP !== parsed.totalCOP ||
      (typeof currentPricing.finalUSD === 'number' && parsed.totalUSD !== currentPricing.finalUSD)
    ) {
      localStorage.removeItem(PENDING_DRAFT_KEY);
      return null;
    }
    const accountCheck = validateAccount(parsed.game, parsed.playerId);
    if (!accountCheck.isValid) {
      localStorage.removeItem(PENDING_DRAFT_KEY);
      return null;
    }
    const safeCountry: CountryCode =
      parsed.country === 'CO' || parsed.country === 'MX' || parsed.country === 'OTHER'
        ? parsed.country
        : parsed.country === ('US' as string)
        ? 'OTHER'
        : 'CO';
    const allowedMethods = getPaymentMethodsForCountry(safeCountry);
    const matchedMethod = allowedMethods.find((m) => m.id === parsed.paymentMethodId);
    if (!matchedMethod) {
      localStorage.removeItem(PENDING_DRAFT_KEY);
      return null;
    }
    const countryLabelMap: Record<CountryCode, string> = {
      CO: 'Colombia',
      MX: 'México',
      OTHER: 'Otro',
    };
    return {
      ...parsed,
      country: safeCountry,
      countryLabel: countryLabelMap[safeCountry],
      paymentMethodId: matchedMethod.id,
      paymentMethodName: matchedMethod.name,
      playerId: parsed.playerId.trim().slice(0, 120),
      verifiedName:
        typeof parsed.verifiedName === 'string' ? parsed.verifiedName.trim().slice(0, 64) : undefined,
    };
  } catch {
    return null;
  }
}

export function savePendingOrderDraft(draft: PendingOrderDraft): void {
  try {
    localStorage.setItem(PENDING_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* ignore */
  }
}

export function clearPendingOrderDraft(): void {
  try {
    localStorage.removeItem(PENDING_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
