import type { CatalogTab } from '../types/store.ts';

export interface RouteMeta {
  path: string;
  tab: CatalogTab;
  socialBrand?: 'netflix' | 'capcut' | 'all';
  title: string;
  description: string;
  heroTitleEs: [string, string];
  heroTitleEn: [string, string];
  heroSubtitleEs: string;
  heroSubtitleEn: string;
  seoCopyEs: string;
  seoCopyEn: string;
}

export const STORE_ROUTES: Record<string, RouteMeta> = {
  '/': {
    path: '/',
    tab: 'freefire',
    title: 'Nuvem Shop — Free Fire, Robux, Telegram Stars y Discord en LATAM',
    description:
      'Recarga diamantes Free Fire por UID, Robux +18 y -18, Estrellas de Telegram, Discord Boost y planes Netflix o CapCut para Colombia, México y todo LATAM.',
    heroTitleEs: ['Recargas', 'directas'],
    heroTitleEn: ['Direct', 'top-ups'],
    heroSubtitleEs:
      'Diamantes Free Fire por UID, Robux +18/-18, Estrellas de Telegram, Discord y planes digitales para todo LATAM sin contraseñas.',
    heroSubtitleEn:
      'Free Fire diamonds by UID, Roblox Robux +18/-18, Telegram Stars, Discord, and digital plans across LATAM with zero passwords.',
    seoCopyEs:
      'En Nuvem Shop recargas rápido para Colombia, México y todo LATAM, sin contraseñas y con atención directa por WhatsApp.',
    seoCopyEn:
      'Top up quickly at Nuvem Shop for Colombia, Mexico, and all of LATAM with zero passwords and direct WhatsApp support.',
  },
  '/diamantes-free-fire': {
    path: '/diamantes-free-fire',
    tab: 'freefire',
    title: 'Recargar Diamantes Free Fire por UID en LATAM | Nuvem Shop',
    description:
      'Compra diamantes Free Fire desde 110 hasta 6.160 diamantes con bono incluido ($3.000 COP / $18 MXN / US$ 0.90) para Colombia, México y todo LATAM. Sin contraseñas.',
    heroTitleEs: ['Diamantes', 'Free Fire'],
    heroTitleEn: ['Free Fire', 'Diamonds'],
    heroSubtitleEs:
      'Recarga directa con tu UID desde 110 hasta 6.160 diamantes (con bono incluido) para todo LATAM.',
    heroSubtitleEn:
      'Direct UID top-up from 110 up to 6,160 diamonds (bonus included) across LATAM.',
    seoCopyEs:
      'Recarga diamantes de Free Fire por ID de Jugador (UID) en Colombia, México y todo LATAM sin contraseñas.',
    seoCopyEn:
      'Free Fire diamond top-ups by Player UID for Colombia, Mexico, and all of LATAM with no passwords required.',
  },
  '/robux-roblox': {
    path: '/robux-roblox',
    tab: 'roblox',
    title: 'Comprar Robux Roblox +18 y -18 en LATAM | Nuvem Shop',
    description:
      'Recarga Robux para cuentas +18 y -18 para Colombia, México y todo LATAM solo con tu nombre de usuario.',
    heroTitleEs: ['Robux para', 'tu cuenta'],
    heroTitleEn: ['Robux for', 'your account'],
    heroSubtitleEs:
      'Elige entre 200 y 4.500 Robux para cuentas +18 y -18 ingresando únicamente tu usuario de Roblox.',
    heroSubtitleEn:
      'Choose between 200 and 4,500 Robux for +18 and -18 accounts using only your Roblox username.',
    seoCopyEs:
      'Compra Robux para Roblox (+18 y -18) en COP, MXN o USD de forma rápida y segura. Nunca pedimos contraseñas.',
    seoCopyEn:
      'Buy Roblox Robux (+18 and -18) quickly and securely. We never ask for your password.',
  },
  '/telegram': {
    path: '/telegram',
    tab: 'telegram',
    title: 'Comprar Estrellas de Telegram en LATAM | Nuvem Shop',
    description:
      'Recarga desde 100 hasta 10.000 Estrellas de Telegram para todo LATAM con tu @usuario.',
    heroTitleEs: ['Estrellas de', 'Telegram'],
    heroTitleEn: ['Telegram', 'Stars'],
    heroSubtitleEs:
      'Elige entre 100 y 10.000 Estrellas de Telegram ingresando únicamente tu usuario.',
    heroSubtitleEn:
      'Choose between 100 and 10,000 Telegram Stars using only your username.',
    seoCopyEs:
      'Compra Estrellas de Telegram en COP, MXN o USD sin contraseñas y con atención directa por WhatsApp.',
    seoCopyEn:
      'Buy Telegram Stars quickly without passwords and with direct WhatsApp support.',
  },
  '/discord': {
    path: '/discord',
    tab: 'discord',
    title: 'Discord Server Boost 14x1 Mes y Tools en LATAM | Nuvem Shop',
    description:
      'Activa Server Boost 14 x 1 Mes o Discord Tool Self-Bot Code para todo LATAM con pago seguro.',
    heroTitleEs: ['Servicios', 'Discord'],
    heroTitleEn: ['Discord', 'Services'],
    heroSubtitleEs:
      'Server Boost 14 x 1 Mes y Discord Tool Self-Bot Code con entrega segura.',
    heroSubtitleEn:
      'Server Boost 14 x 1 Month and Discord Tool Self-Bot Code with secure delivery.',
    seoCopyEs:
      'Mejora tu servidor con Server Boost 14 x 1 Mes o adquiere herramientas digitales de Discord desde cualquier país de LATAM.',
    seoCopyEn:
      'Upgrade your server with Server Boost 14 x 1 Month or get Discord digital tools from anywhere in LATAM.',
  },
  '/netflix': {
    path: '/netflix',
    tab: 'social',
    socialBrand: 'netflix',
    title: 'Planes Netflix Estándar y Premium en LATAM | Nuvem Shop',
    description:
      'Activa planes digitales Netflix Estándar y Netflix Premium para Colombia, México y todo LATAM.',
    heroTitleEs: ['Planes', 'Netflix'],
    heroTitleEn: ['Netflix', 'Plans'],
    heroSubtitleEs:
      'Disfruta tus series y películas favoritas con activación rápida.',
    heroSubtitleEn:
      'Enjoy your favorite series and movies with fast activation.',
    seoCopyEs:
      'Adquiere planes Netflix Estándar o Premium en COP, MXN o USD con entrega digital y pago seguro.',
    seoCopyEn:
      'Get Netflix Standard or Premium plans with fast digital delivery.',
  },
  '/capcut': {
    path: '/capcut',
    tab: 'social',
    socialBrand: 'capcut',
    title: 'Planes CapCut Estándar y Pro en LATAM | Nuvem Shop',
    description:
      'Activa planes digitales CapCut Estándar y CapCut Pro para Colombia, México y todo LATAM.',
    heroTitleEs: ['Planes', 'CapCut Pro'],
    heroTitleEn: ['CapCut Pro', 'Plans'],
    heroSubtitleEs:
      'Edición profesional sin límites con activación rápida.',
    heroSubtitleEn:
      'Unlimited pro video editing with fast activation.',
    seoCopyEs:
      'Adquiere planes CapCut Estándar o Pro en COP, MXN o USD con entrega digital y pago seguro.',
    seoCopyEn:
      'Get CapCut Standard or Pro plans with fast digital delivery.',
  },
  '/netflix-capcut': {
    path: '/netflix-capcut',
    tab: 'social',
    socialBrand: 'netflix',
    title: 'Planes Netflix y CapCut Pro en LATAM | Nuvem Shop',
    description:
      'Activa planes digitales Netflix y CapCut Pro para Colombia, México y todo LATAM.',
    heroTitleEs: ['Netflix y', 'CapCut Pro'],
    heroTitleEn: ['Netflix &', 'CapCut Pro'],
    heroSubtitleEs:
      'Planes de entretenimiento y edición de video con activación rápida.',
    heroSubtitleEn:
      'Entertainment and video editing plans with fast activation.',
    seoCopyEs:
      'Adquiere planes Netflix o CapCut desde cualquier país de LATAM con pago seguro.',
    seoCopyEn:
      'Get Netflix or CapCut plans from anywhere in LATAM with secure payment.',
  },
  '/programa': {
    path: '/programa',
    tab: 'freefire',
    title: 'Programa de Colaboradores | Nuvem Shop',
    description:
      'Conoce el próximo Programa de Colaboradores de Nuvem Shop para creadores y comunidades.',
    heroTitleEs: ['Programa de', 'Colaboradores'],
    heroTitleEn: ['Collaborator', 'Program'],
    heroSubtitleEs: 'Próximamente disponible para creadores y comunidades.',
    heroSubtitleEn: 'Coming soon for creators and communities.',
    seoCopyEs: 'Programa de Colaboradores de Nuvem Shop (en preparación).',
    seoCopyEn: 'Nuvem Shop Collaborator Program (coming soon).',
  },
};

export function isProgramPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return clean === '/programa';
}

export function resolveRouteMeta(pathname: string): RouteMeta {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return STORE_ROUTES[clean] || STORE_ROUTES['/'];
}

export function getRoutePathForTab(
  tab: CatalogTab,
  socialBrand?: 'netflix' | 'capcut' | 'all'
): string {
  if (tab === 'roblox') return '/robux-roblox';
  if (tab === 'telegram') return '/telegram';
  if (tab === 'discord') return '/discord';
  if (tab === 'social') {
    if (socialBrand === 'capcut') return '/capcut';
    if (socialBrand === 'netflix') return '/netflix';
    return '/netflix';
  }
  return '/diamantes-free-fire';
}
