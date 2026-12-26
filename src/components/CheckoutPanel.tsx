import React from 'react';
import {
  X,
  Send,
  ShieldCheck,
  Check,
  AlertCircle,
  LockKeyhole,
  Smartphone,
  Building2,
  Wallet,
  Coins,
  SearchCheck,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import type {
  DiamondPackage,
  CatalogTab,
  PaymentMethod,
  RobloxAccountTier,
} from '../types/store.ts';
import {
  GAME_INFO,
  getPaymentMethodsForCountry,
  getPackageLabel,
  calculateOrderPricing,
  ROBLOX_NO_2FA_ALLOWED_PACKAGE_ID,
  validateAccount,
  validateRobloxTwoFactorSelection,
} from '../utils/rechargeLogic.ts';
import { useI18n } from '../i18n.tsx';
import { getFfInitial, sanitizeFfUid, type VerifiedFfProfile } from '../utils/ffVerifier.ts';

interface CheckoutPanelProps {
  game: CatalogTab;
  robloxTier?: RobloxAccountTier;
  onRobloxTierChange?: (tier: RobloxAccountTier) => void;
  robloxTwoFactor?: boolean | null;
  onRobloxTwoFactorChange?: (enabled: boolean) => void;
  onSwitchToRobux400?: () => void;
  twoFactorError?: string | null;
  playerId: string;
  onPlayerIdChange: (id: string) => void;
  verifiedFfProfile?: VerifiedFfProfile | null;
  isVerifyingFf?: boolean;
  ffVerifySlow?: boolean;
  ffVerifyError?: string | null;
  onVerifyFf?: () => void;
  onResetFfVerification?: () => void;
  selectedPackage: DiamondPackage | null;
  selectedPayment: PaymentMethod | null;
  onSelectPayment: (m: PaymentMethod) => void;
  onProceed: () => void;
  error: string | null;
}

const PAY_ICONS: Record<string, React.ReactNode> = {
  nequi: <Smartphone className="w-5 h-5" aria-hidden="true" />,
  bancolombia: <Building2 className="w-5 h-5" aria-hidden="true" />,
  binance: <Coins className="w-5 h-5" aria-hidden="true" />,
};

export const CheckoutPanel: React.FC<CheckoutPanelProps> = ({
  game,
  robloxTier = '+18',
  onRobloxTierChange,
  robloxTwoFactor = null,
  onRobloxTwoFactorChange,
  onSwitchToRobux400,
  twoFactorError = null,
  playerId,
  onPlayerIdChange,
  verifiedFfProfile = null,
  isVerifyingFf = false,
  ffVerifySlow = false,
  ffVerifyError = null,
  onVerifyFf,
  onResetFfVerification,
  selectedPackage,
  selectedPayment,
  onSelectPayment,
  onProceed,
  error,
}) => {
  const { t, formatPrice, country } = useI18n();
  const info = GAME_INFO[game];
  const isFreeFire = game === 'freefire';
  const isRoblox = game === 'roblox';
  const isTelegram = game === 'telegram';
  const isDiscord = game === 'discord';
  const isSocial = game === 'social';
  const pricing = selectedPackage ? calculateOrderPricing(selectedPackage) : null;
  const availablePaymentMethods = getPaymentMethodsForCountry(country);
  const activeFfProfile =
    isFreeFire && verifiedFfProfile && verifiedFfProfile.uid === playerId.trim()
      ? verifiedFfProfile
      : null;

  const liveValidation = playerId.trim().length > 0 ? validateAccount(game, playerId) : null;
  const liveTwoFactorCheck =
    isRoblox && robloxTwoFactor !== null
      ? validateRobloxTwoFactorSelection(selectedPackage?.id, robloxTwoFactor)
      : null;
  const displayTwoFactorError =
    twoFactorError ||
    (liveTwoFactorCheck && !liveTwoFactorCheck.isValid && liveTwoFactorCheck.error
      ? t(liveTwoFactorCheck.error)
      : null);
  const canSwitchTo400 = Boolean(
    isRoblox &&
      robloxTwoFactor === false &&
      selectedPackage &&
      selectedPackage.id !== ROBLOX_NO_2FA_ALLOWED_PACKAGE_ID &&
      onSwitchToRobux400
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (isSocial) {
      onPlayerIdChange(v.slice(0, 80));
      return;
    }
    if (isDiscord) {
      onPlayerIdChange(v.slice(0, 120));
      return;
    }
    if (isTelegram) {
      onPlayerIdChange(v.replace(/[^a-zA-Z0-9_@]/g, '').slice(0, 33));
      return;
    }
    onPlayerIdChange(
      isRoblox ? v.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20) : sanitizeFfUid(v)
    );
  };

  return (
    <div className="liquid-glass rounded-[26px] overflow-hidden">
      <div className="px-5 py-3.5 border-b border-white/[0.1] bg-white/[0.03] flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-xs font-bold text-blue-200 tracking-wide">
          <LockKeyhole className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
          {t('Ingresa los datos de tu cuenta')}
        </span>
        <span className="text-[11px] font-semibold text-sky-300">{t('100% Seguro')}</span>
      </div>

      {/* Paso 1 del panel: UID / Usuario / Contacto con validación en vivo */}
      <div className="p-5 sm:p-6 border-b border-white/[0.08] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="player-id" className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-[8px] bg-blue-500/25 border border-blue-400/35 text-blue-200 text-xs flex items-center justify-center tabular-nums">
              1
            </span>
            {t(info.accountLabel)}
          </label>
          <span className="text-[11px] font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            {isRoblox
              ? `${playerId.length}/20`
              : isTelegram
              ? '@usuario'
              : isDiscord
              ? 'User / Invite'
              : isSocial
              ? 'Email'
              : `${playerId.length}/15`}
          </span>
        </div>

        <div className={isFreeFire && onVerifyFf ? 'flex flex-col sm:flex-row gap-2.5' : ''}>
          <div className="relative flex-1 min-w-0">
            <input
              id="player-id"
              type="text"
              inputMode={isSocial ? 'email' : isRoblox || isTelegram || isDiscord ? 'text' : 'numeric'}
              autoCapitalize="none"
              autoCorrect="off"
              maxLength={isFreeFire ? 15 : undefined}
              disabled={isFreeFire && isVerifyingFf}
              placeholder={info.placeholder}
              value={playerId}
              onChange={handleChange}
              onKeyDown={(e) => {
                if (isFreeFire && onVerifyFf && e.key === 'Enter') {
                  e.preventDefault();
                  onVerifyFf();
                }
              }}
              aria-invalid={Boolean(
                error || (isFreeFire && ffVerifyError) || (liveValidation && !liveValidation.isValid)
              )}
              className={`w-full min-h-[48px] pl-4 pr-11 rounded-[16px] bg-white/[0.06] border text-white placeholder-slate-400/75 font-mono text-sm sm:text-base transition-colors outline-none disabled:opacity-60 disabled:cursor-not-allowed ${
                error || (isFreeFire && ffVerifyError) || (liveValidation && !liveValidation.isValid)
                  ? 'border-rose-400/80'
                  : activeFfProfile || (!isFreeFire && liveValidation?.isValid)
                  ? 'border-emerald-400/70'
                  : 'border-white/[0.14] focus:border-sky-400'
              }`}
            />
            {playerId && !(isFreeFire && isVerifyingFf) && (
              <button
                type="button"
                onClick={() => onPlayerIdChange('')}
                aria-label={t('Borrar ID')}
                className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {isFreeFire && onVerifyFf && (
            <button
              type="button"
              data-testid="verify-ff-btn"
              onClick={onVerifyFf}
              disabled={isVerifyingFf || playerId.trim().length === 0}
              className="min-h-[48px] px-5 rounded-[16px] bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed shadow-[0_6px_18px_rgba(14,165,233,0.28)]"
            >
              {isVerifyingFf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  <span>{t('Verificando...')}</span>
                </>
              ) : (
                <>
                  <SearchCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('Verificar ID')}</span>
                </>
              )}
            </button>
          )}
        </div>

        {isFreeFire && isVerifyingFf ? (
          <div
            aria-live="polite"
            aria-busy="true"
            className="rounded-[16px] bg-white/[0.04] border border-sky-400/30 p-3.5 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
              <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0" aria-hidden="true" />
              <span>
                {ffVerifySlow
                  ? t('Despertando servidor, esto puede tardar hasta 60 segundos...')
                  : t('Consultando tu cuenta de Free Fire...')}
              </span>
            </div>
            <div className="flex items-center gap-3 animate-pulse">
              <div className="w-11 h-11 rounded-xl bg-white/10 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-2/3 rounded bg-white/10" />
                <div className="h-2.5 w-1/3 rounded bg-white/10" />
              </div>
            </div>
          </div>
        ) : activeFfProfile ? (
          <div
            aria-live="polite"
            data-testid="ff-verified-card"
            className="rounded-[18px] bg-emerald-500/[0.1] border border-emerald-400/45 p-4 space-y-3"
          >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <Check className="w-3.5 h-3.5 stroke-[3]" aria-hidden="true" />
                  <span>{t('Cuenta verificada')}</span>
                </span>
                <span className="font-mono text-[11px] text-emerald-100/80">
                  UID: {activeFfProfile.uid}
                </span>
              </div>

              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-sky-400 to-blue-600 text-white text-xl font-extrabold flex items-center justify-center shrink-0 shadow-[0_6px_16px_rgba(14,165,233,0.3)] select-none">
                  {getFfInitial(activeFfProfile.nombre)}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div
                    data-testid="ff-verified-name"
                    className="font-display text-lg font-extrabold text-white leading-tight [overflow-wrap:anywhere]"
                  >
                    {activeFfProfile.nombre}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-200">
                    <span className="px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/[0.14]">
                      {t('Región:')} {activeFfProfile.region}
                    </span>
                    {activeFfProfile.level !== null && (
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/[0.14]">
                        {t('Nivel:')} {String(activeFfProfile.level)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {onResetFfVerification && (
                <button
                  type="button"
                  data-testid="ff-not-my-account"
                  onClick={() => {
                    onResetFfVerification();
                    document.getElementById('player-id')?.focus();
                  }}
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.16] text-xs font-bold text-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('No es mi cuenta')}</span>
                </button>
              )}
            </div>
          ) : isFreeFire && ffVerifyError ? (
            <div
              role="status"
              data-testid="ff-verify-error"
              className="rounded-[12px] bg-sky-500/[0.07] border border-sky-400/25 px-3 py-2 flex items-start gap-2 text-xs text-slate-200 leading-snug"
            >
              <AlertCircle className="w-3.5 h-3.5 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {ffVerifyError} {t('Si tu ID está bien escrito, puedes continuar al pago igual.')}
              </span>
            </div>
          ) : error ? (
            <p
              role="alert"
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-300"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          ) : liveValidation && !liveValidation.isValid ? (
            <p
              aria-live="polite"
              className="flex items-center gap-1.5 text-xs text-rose-300"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {liveValidation.error}
            </p>
          ) : liveValidation?.isValid && !isFreeFire ? (
            <p
              aria-live="polite"
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300"
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {isRoblox || isTelegram
                ? t('Usuario Válido')
                : t('Contacto Verificado')}
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" aria-hidden="true" />
              {isSocial
                ? t('No pedimos contraseñas. Usamos tu correo solo para entrega y soporte.')
                : isDiscord
                ? t('No pedimos contraseñas. Ingresa tu usuario de Discord o el enlace de tu servidor.')
                : isTelegram
                ? t('No pedimos contraseñas, solo tu @usuario público de Telegram.')
                : isRoblox
                ? t('No necesitamos tu contraseña, solo tu usuario.')
                : t('No pedimos contraseñas, solo tu ID numérico de Free Fire.')}
            </p>
          )}

        {isFreeFire && (
          <div className="rounded-[14px] bg-sky-500/[0.06] border border-sky-400/20 px-3 py-2 flex items-start gap-2 text-[11px] text-slate-300 leading-snug">
            <span className="px-1.5 py-0.5 rounded bg-sky-500/20 border border-sky-400/30 text-[10px] font-bold text-sky-300 uppercase tracking-wide shrink-0">
              Beta
            </span>
            <span>
              {t('Apenas estamos probando esta opción, por lo que puede fallar o no detectar cuentas nuevas. Revisa tu ID con cuidado y continúa al pago sin problema.')}
            </span>
          </div>
        )}

        {isRoblox && onRobloxTierChange && (
          <div className="pt-2 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-200">
                {t('Tipo de cuenta Roblox:')}
              </span>
              <span className="text-[11px] text-sky-300/90 font-medium">
                {t('Mismo precio en +18 y -18')}
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label={t('Tipo de cuenta Roblox')}
              className="ios-segmented-track grid grid-cols-2 gap-1 p-1 rounded-[14px]"
            >
              {(['+18', '-18'] as const).map((tier) => {
                const active = robloxTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onRobloxTierChange(tier)}
                    data-testid={`roblox-tier-${tier}`}
                    className={`min-h-[40px] px-3 py-2 rounded-[10px] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'ios-segmented-pill-active'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-sky-200 shrink-0" aria-hidden="true" />}
                    <span>{tier === '+18' ? t('Cuenta +18') : t('Cuenta -18')}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {isRoblox && onRobloxTwoFactorChange && (
          <div
            id="roblox-two-factor-section"
            className={`pt-2.5 space-y-2 rounded-[16px] p-3 border transition-colors ${
              displayTwoFactorError
                ? 'bg-rose-500/[0.08] border-rose-400/60'
                : 'bg-white/[0.03] border-white/[0.09]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-100">
                {t('¿Tienes la verificación en dos pasos activada?')}
              </span>
              <span className="text-[11px] text-sky-300/90 font-medium">
                {t('Seguridad Roblox')}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label={t('Verificación en dos pasos de Roblox')}
              className="ios-segmented-track grid grid-cols-2 gap-1 p-1 rounded-[14px]"
            >
              {(
                [
                  { value: true, label: t('Sí, activada'), testId: 'roblox-2fa-yes' },
                  { value: false, label: t('No, desactivada'), testId: 'roblox-2fa-no' },
                ] as const
              ).map((opt) => {
                const active = robloxTwoFactor === opt.value;
                return (
                  <button
                    key={opt.testId}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onRobloxTwoFactorChange(opt.value)}
                    data-testid={opt.testId}
                    className={`min-h-[40px] px-3 py-2 rounded-[10px] text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      active
                        ? 'ios-segmented-pill-active'
                        : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-sky-200 shrink-0" aria-hidden="true" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {displayTwoFactorError ? (
              <div className="space-y-2">
                <p
                  role="alert"
                  className="flex items-start gap-1.5 text-xs font-semibold text-rose-300 leading-snug"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{displayTwoFactorError}</span>
                </p>
                {canSwitchTo400 && (
                  <button
                    type="button"
                    onClick={onSwitchToRobux400}
                    className="btn-interactive min-h-[34px] px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-300/45 text-[11px] font-bold text-rose-100 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{t('Cambiar al paquete de 400 Robux')}</span>
                  </button>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 leading-snug">
                {t('Si no tienes la verificación en dos pasos activada, solo está disponible el paquete de 400 Robux.')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Paso 2 del panel: Selección de método de pago */}
      <div className="p-5 sm:p-6 border-b border-white/[0.08] space-y-3">
        <div className="text-sm font-bold text-white flex items-center gap-2">
          <span className="w-6 h-6 rounded-[8px] bg-blue-500/25 border border-blue-400/35 text-blue-200 text-xs flex items-center justify-center tabular-nums">
            2
          </span>
          {t('Elige tu método de pago')}
        </div>

        <div
          className={
            availablePaymentMethods.length === 1
              ? 'grid grid-cols-1 gap-2.5 sm:gap-3'
              : 'grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3'
          }
        >
          {availablePaymentMethods.map((method, idx) => {
            const disabled = Boolean(method.comingSoon);
            const on = !disabled && selectedPayment?.id === method.id;
            return (
              <button
                key={method.id}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (!disabled) onSelectPayment(method);
                }}
                aria-pressed={on}
                aria-disabled={disabled}
                className={`group relative rounded-[18px] p-3 sm:p-4 border text-left flex flex-col justify-between gap-2.5 transition-colors overflow-hidden active:scale-[0.99] ${
                  availablePaymentMethods.length > 1 && idx === 0
                    ? 'col-span-2 sm:col-span-1'
                    : ''
                } ${
                  disabled
                    ? 'bg-white/[0.03] border-white/[0.08] opacity-60 cursor-not-allowed'
                    : on
                    ? 'is-selected-card bg-sky-500/[0.14] border-sky-400/85 shadow-[0_10px_24px_rgba(14,165,233,0.2),inset_0_1px_0_rgba(255,255,255,0.24)] cursor-pointer'
                    : 'bg-white/[0.04] border-white/[0.12] hover:border-white/25 hover:bg-white/[0.07] cursor-pointer'
                }`}
              >
                <div
                  className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/40 to-transparent opacity-70"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-center justify-between gap-1.5 w-full min-w-0">
                  <span
                    className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border shrink-0 transition-colors ${
                      disabled
                        ? 'bg-white/[0.03] border-white/10 text-slate-400'
                        : on
                        ? 'bg-sky-400/15 border-sky-400/55 text-sky-300'
                        : 'bg-blue-500/10 border-blue-400/20 text-blue-300 group-hover:text-sky-300'
                    }`}
                  >
                    {PAY_ICONS[method.id] || <Wallet className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />}
                  </span>

                  {disabled ? (
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-normal sm:tracking-wide px-1.5 sm:px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-600/40 text-slate-300 whitespace-nowrap shrink-0">
                      {t('Próximamente')}
                    </span>
                  ) : on ? (
                    <span className="w-5 h-5 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  ) : null}
                </div>

                <div className="relative z-10 min-w-0 space-y-0.5">
                  <div className="font-display text-sm sm:text-[15px] font-bold text-white leading-tight">
                    {method.name}
                  </div>
                  <div className="text-[11px] text-slate-400 leading-snug">
                    {t(method.shortDesc)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Total y CTA */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="rounded-[20px] bg-white/[0.04] border border-white/[0.12] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>{t('Paquete:')}</span>
            <span className="font-bold text-white">
              {selectedPackage
                ? isRoblox && robloxTier
                  ? `${getPackageLabel(selectedPackage, game)} (${robloxTier})`
                  : getPackageLabel(selectedPackage, game)
                : t('Ninguno seleccionado')}
            </span>
          </div>

          {isRoblox && (
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>{t('Verificación 2 pasos:')}</span>
              <span
                className={`font-bold ${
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

          <div className="pt-2 border-t border-white/10 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
              {t('Total a pagar')}
            </span>
            <div className="flex items-baseline gap-2 tabular-nums whitespace-nowrap">
              <span className="font-display text-xl sm:text-2xl font-extrabold text-sky-300 whitespace-nowrap">
                {pricing ? formatPrice(pricing.finalCOP, pricing.finalUSD) : formatPrice(0)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onProceed}
          disabled={!selectedPackage || !selectedPayment}
          className="w-full min-h-[50px] px-5 rounded-full btn-primary-nuvem text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>{t('Ir a pagar y subir comprobante')}</span>
        </button>
      </div>
    </div>
  );
};
