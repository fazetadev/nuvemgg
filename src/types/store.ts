export type GameId = 'freefire' | 'roblox';

/** Pestaña activa del catálogo en la tienda. */
export type CatalogTab = GameId | 'telegram' | 'discord' | 'social';

export type RobloxAccountTier = '+18' | '-18';

export type CountryCode = 'CO' | 'MX' | 'OTHER';

export interface DiamondPackage {
  id: string;
  /** Total que recibe el cliente (base + bono) */
  diamonds: number;
  bonusDiamonds?: number;
  priceCOP: number;
  priceUSD?: number; // precio fijo en USD (si no existe se calcula con la tasa)
  tag?: string;
  tagTone?: 'hot' | 'fav' | 'value' | 'popular';
  incentive?: string;
  highlight?: boolean;
  title?: string;
  subtitle?: string;
  displayName?: string;
  image?: string;
}

export interface PaymentMethod {
  id: string;
  name: string;
  shortDesc: string;
  badge?: string;
  colorHex: string;
  instructions: string;
  identifier: string;
  accountHolder?: string;
  steps?: string[];
  qrImage?: string;
  appUrl?: string;
  comingSoon?: boolean;
  iconName: string;
}

export interface PendingOrderDraft {
  draftId: string;
  game: CatalogTab;
  playerId: string;
  verifiedName?: string;
  country: CountryCode;
  countryLabel: string;
  packageId: string;
  packageName: string;
  diamonds: number;
  totalCOP: number;
  totalUSD?: number;
  paymentMethodId: string;
  paymentMethodName: string;
  accountVariant?: RobloxAccountTier;
  robloxTwoFactor?: boolean;
  createdAt: string;
}
