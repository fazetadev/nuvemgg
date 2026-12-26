import React from 'react';
import { MessageCircle, ShieldCheck, Zap, Send } from 'lucide-react';
import type {
  CatalogTab,
  DiamondPackage,
  PaymentMethod,
  RobloxAccountTier,
} from '../types/store.ts';
import {
  calculateOrderPricing,
  GAME_INFO,
  getPackageLabel,
} from '../utils/rechargeLogic.ts';
import { useI18n } from '../i18n.tsx';

interface PurchaseSummarySidebarProps {
  game: CatalogTab;
  robloxTier?: RobloxAccountTier;
  robloxTwoFactor?: boolean | null;
  selectedPackage: DiamondPackage | null;
  playerId: string;
  verifiedFfName?: string | null;
  selectedPayment: PaymentMethod | null;
  onProceed: () => void;
  isSubmitting?: boolean;
}

export const PurchaseSummarySidebar: React.FC<PurchaseSummarySidebarProps> = ({
  game,
  robloxTier,
  robloxTwoFactor = null,
  selectedPackage,
  playerId,
  verifiedFfName = null,
  selectedPayment,
  onProceed,
  isSubmitting = false,
}) => {
  const { t, formatPrice, countryLabel } = useI18n();
  const info = GAME_INFO[game];
  const pricing = selectedPackage ? calculateOrderPricing(selectedPackage) : null;

  const accountLabel =
    game === 'roblox' || game === 'telegram'
      ? t('Usuario:')
      : game === 'social' || game === 'discord'
      ? t('Contacto:')
      : t('ID de jugador:');

  return (
    <aside className="liquid-glass rounded-[24px] p-5 space-y-4 lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-white/[0.1] pb-3">
        <h3 className="font-display text-base font-bold text-white">{t('Resumen de Compra')}</h3>
        <span className="text-[11px] font-semibold text-emerald-300">{t('Vía WhatsApp')}</span>
      </div>

      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">{t('País:')}</span>
          <span className="font-bold text-white">{t(countryLabel)}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">{t('Juego:')}</span>
          <span className="font-bold text-white">{info.name}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">{t('Paquete:')}</span>
          <span className="font-bold text-white text-right">
            {selectedPackage
              ? game === 'roblox' && robloxTier
                ? `${getPackageLabel(selectedPackage, game)} (${robloxTier})`
                : getPackageLabel(selectedPackage, game)
              : t('Ninguno seleccionado')}
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <span className="text-slate-400 shrink-0">{accountLabel}</span>
          <span className="font-mono font-semibold text-sky-200 break-all text-right">
            {playerId.trim() || '—'}
          </span>
        </div>

        {game === 'freefire' && verifiedFfName && (
          <div className="flex items-start justify-between gap-3">
            <span className="text-slate-400 shrink-0">{t('Cuenta:')}</span>
            <span className="font-bold text-emerald-300 text-right [overflow-wrap:anywhere]">
              {verifiedFfName}
            </span>
          </div>
        )}

        {game === 'roblox' && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">{t('Verificación 2 pasos:')}</span>
            <span
              className={`font-bold text-right ${
                robloxTwoFactor === true
                  ? 'text-emerald-300'
                  : robloxTwoFactor === false
                  ? 'text-sky-200'
                  : 'text-slate-300'
              }`}
            >
              {robloxTwoFactor === true
                ? t('Sí, activada')
                : robloxTwoFactor === false
                ? t('No, desactivada')
                : t('Por seleccionar')}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">{t('Método de pago:')}</span>
          <span className="font-bold text-white">
            {selectedPayment?.name || t('Por seleccionar')}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400 inline-flex items-center gap-1">
            <MessageCircle className="w-3 h-3 text-emerald-400" aria-hidden="true" />
            <span>{t('Atención:')}</span>
          </span>
          <span className="font-bold text-emerald-300 text-right">
            {t('Directa por WhatsApp')}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-white/[0.1] flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap">
          {t('Total a Pagar')}
        </span>
        <span className="font-display text-2xl font-extrabold text-sky-300 tabular-nums whitespace-nowrap">
          {pricing ? formatPrice(pricing.finalCOP, pricing.finalUSD) : formatPrice(0)}
        </span>
      </div>

      <button
        type="button"
        onClick={onProceed}
        disabled={!selectedPackage || !selectedPayment || isSubmitting}
        className="w-full min-h-[46px] px-4 rounded-full btn-primary-nuvem text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
        <span>{isSubmitting ? t('Procesando...') : t('Ir a pagar y subir comprobante')}</span>
      </button>

      <div className="pt-2 border-t border-white/10 flex items-center justify-center gap-4 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          {t('100% Seguro')}
        </span>
        <span className="inline-flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
          {t('Verificación manual')}
        </span>
      </div>
    </aside>
  );
};
