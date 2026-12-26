import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Coins,
  Copy,
  Download,
  ExternalLink,
  ImagePlus,
  Loader2,
  Mail,
  MessageCircle,
  QrCode,
  RefreshCw,
  Share2,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import type { PendingOrderDraft } from '../types/store.ts';
import {
  buildWhatsAppOrderMessage,
  findPaymentMethodById,
  GAME_INFO,
  generateOrderMailtoLink,
  getCryptoWhatsAppLink,
  getGeneralWhatsAppLink,
  safeExternalHref,
} from '../utils/rechargeLogic.ts';
import { IMAGES } from '../config/images.ts';
import { compressProofImage, type CompressedProofImage } from '../utils/imageCompression.ts';
import { useI18n } from '../i18n.tsx';

interface PaymentProofViewProps {
  draft: PendingOrderDraft;
  onCancelDraft: () => void;
}

type ProofStep = 'pay' | 'upload' | 'whatsapp';

export const PaymentProofView: React.FC<PaymentProofViewProps> = ({
  draft,
  onCancelDraft,
}) => {
  const { t, formatPrice, toUSD } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<ProofStep>('pay');
  const [compressed, setCompressed] = useState<CompressedProofImage | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedPlayerId, setCopiedPlayerId] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [canShareFile, setCanShareFile] = useState(false);

  const info = GAME_INFO[draft.game || 'freefire'];
  const paymentMethod = findPaymentMethodById(draft.paymentMethodId);
  const isBinance = draft.paymentMethodId === 'binance';
  const isBancolombia = draft.paymentMethodId === 'bancolombia';
  const hasAccountNumber = Boolean(paymentMethod?.identifier && !isBinance);

  const totalLabel = formatPrice(draft.totalCOP, draft.totalUSD);
  const usdAmount = toUSD(draft.totalCOP, draft.totalUSD);

  const orderMessage = buildWhatsAppOrderMessage({
    orderId: draft.draftId,
    playerId: draft.playerId,
    packageName: draft.packageName,
    totalLabel,
    paymentMethod: draft.paymentMethodName,
    game: draft.game,
    countryLabel: draft.countryLabel || 'Colombia',
    verifiedName: draft.verifiedName,
    robloxTwoFactor: draft.robloxTwoFactor,
  });

  const whatsappOrderUrl = safeExternalHref(getGeneralWhatsAppLink(orderMessage));
  const otherCryptoWhatsAppUrl = safeExternalHref(
    getCryptoWhatsAppLink({
      orderId: draft.draftId,
      packageName: draft.packageName,
      usdAmount,
      countryLabel: draft.countryLabel || 'Colombia',
    })
  );

  const supportMailUrl = safeExternalHref(
    generateOrderMailtoLink({
      orderId: draft.draftId,
      playerId: draft.playerId,
      packageName: draft.packageName,
      totalLabel,
      countryLabel: draft.countryLabel || 'Colombia',
    })
  );

  useEffect(() => {
    return () => {
      if (compressed?.previewUrl) {
        URL.revokeObjectURL(compressed.previewUrl);
      }
    };
  }, [compressed?.previewUrl]);

  useEffect(() => {
    if (!compressed?.file || typeof navigator === 'undefined') {
      setCanShareFile(false);
      return;
    }
    try {
      const supported =
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [compressed.file] });
      setCanShareFile(Boolean(supported));
    } catch {
      setCanShareFile(false);
    }
  }, [compressed?.file]);

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg(null);
    setIsCompressing(true);
    try {
      const processed = await compressProofImage(file);
      setCompressed((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        return processed;
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : t('No pudimos procesar esa imagen. Prueba con otra captura JPG, PNG o WebP.')
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    void handleFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const copyText = async (text: string, onSuccess: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onSuccess(true);
      window.setTimeout(() => onSuccess(false), 2000);
    } catch {
      onSuccess(false);
    }
  };

  const handleShareWithPhoto = async () => {
    if (!compressed?.file || !canShareFile) return;
    try {
      await navigator.share({
        title: `Pedido #${draft.draftId}`,
        text: orderMessage,
        files: [compressed.file],
      });
    } catch {
      /* User canceled native share sheet */
    }
  };

  const goToStep = (next: ProofStep) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sizeMB = compressed ? (compressed.sizeBytes / (1024 * 1024)).toFixed(2) : null;
  const stepIndex = step === 'pay' ? 1 : step === 'upload' ? 2 : 3;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="liquid-glass rounded-[26px] overflow-hidden text-slate-100">
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-300" />

        {/* Cabecera */}
        <div className="p-5 sm:p-7 border-b border-white/[0.1] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-sky-300 uppercase tracking-wider block">
              {t('Paso final de compra')}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {step === 'pay'
                ? t('Realiza tu pago')
                : step === 'upload'
                ? t('Sube tu comprobante')
                : t('Envía tu pedido por WhatsApp')}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 pt-0.5">
              <span>{t('Pedido:')}</span>
              <span className="font-mono font-bold text-white" data-testid="proof-order-id">
                {draft.draftId}
              </span>
              <button
                type="button"
                onClick={() => void copyText(draft.draftId, setCopiedRef)}
                aria-label={t('Copiar número de pedido')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.14] text-[11px] font-semibold text-sky-200 cursor-pointer transition-colors"
              >
                {copiedRef ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                    <span>{t('¡Copiado!')}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>{t('Copiar')}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
              {t('Total a Pagar')}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-extrabold text-sky-300 tabular-nums whitespace-nowrap">
              {totalLabel}
            </span>
          </div>
        </div>

        {/* Sub-pasos secuenciales: 1. Pago → 2. Comprobante → 3. WhatsApp */}
        <div className="px-4 sm:px-7 pt-5 space-y-2.5">
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold">
            {(
              [
                { id: 'pay', num: 1, label: t('Pagar') },
                { id: 'upload', num: 2, label: t('Comprobante') },
                { id: 'whatsapp', num: 3, label: 'WhatsApp' },
              ] as const
            ).map((item) => {
              const isDone = stepIndex > item.num;
              const isCurrent = stepIndex === item.num;
              const canClick =
                item.id === 'pay' ||
                (item.id === 'upload' && stepIndex >= 2) ||
                (item.id === 'whatsapp' && Boolean(compressed));
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && goToStep(item.id)}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-1.5 sm:px-2.5 rounded-2xl sm:rounded-full border transition-all ${
                    isCurrent
                      ? 'bg-sky-500/20 border-sky-400/70 text-white'
                      : isDone
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 cursor-pointer'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      isDone
                        ? 'bg-emerald-400 text-slate-950'
                        : isCurrent
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {isDone ? <Check className="w-3 h-3 stroke-[3]" /> : item.num}
                  </span>
                  <span className="whitespace-nowrap leading-tight">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="h-1 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 transition-[width] duration-200"
              style={{ width: `${(stepIndex / 3) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-5 text-sm">
          {/* ETAPA 1: SOLO DATOS DE PAGO */}
          {step === 'pay' && (
            <div className="space-y-4">
                <div className="p-4 sm:p-5 rounded-[20px] bg-white/[0.04] border border-sky-400/25 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-sky-300 uppercase tracking-wider">
                      {isBinance
                        ? t('1. Paga con QR de Binance')
                        : isBancolombia
                        ? t('1. Envía desde Bancolombia a Nequi')
                        : t('1. Envía tu pago por Nequi')}
                    </span>
                    <span className="font-bold text-white bg-blue-500/20 border border-blue-400/30 px-3 py-1 rounded-full">
                      {draft.paymentMethodName}
                    </span>
                  </div>

                  {isBinance && paymentMethod ? (
                    <div className="rounded-[20px] bg-[#091326]/90 border border-white/[0.12] p-4 sm:p-6 space-y-5">
                      <div className="flex flex-col items-center text-center gap-4">
                        <div className="rounded-[22px] bg-white p-3 border border-white/80 shadow-[0_14px_36px_rgba(0,0,0,0.45)]">
                          <img
                            src={paymentMethod.qrImage || IMAGES.binanceQr}
                            alt={t('QR de pago Binance Pay')}
                            width={270}
                            height={270}
                            data-testid="binance-qr-image"
                            className="w-60 h-60 sm:w-64 sm:h-64 object-contain block"
                          />
                        </div>

                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                            <QrCode className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{t('Binance Pay · USDT')}</span>
                          </span>
                          <div className="font-mono text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                            US$ {usdAmount.toFixed(2)} USDT
                          </div>
                          <p className="text-xs text-slate-400 tabular-nums">
                            {t('Equivalente pedido:')} {totalLabel}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
                          <a
                            href={safeExternalHref(paymentMethod.appUrl || 'https://app.binance.com/uni-qr/SP2gyQcH')}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid="binance-open-app-btn"
                            className="btn-interactive min-h-[44px] px-6 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-amber-950/35"
                          >
                            <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{t('Open App')}</span>
                          </a>

                          <a
                            href={paymentMethod.qrImage || IMAGES.binanceQr}
                            download="binance-qr-nuvem.png"
                            className="min-h-[44px] px-5 rounded-full border border-white/[0.18] bg-white/[0.08] hover:bg-white/[0.15] text-xs sm:text-sm font-bold text-slate-100 inline-flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{t('Guardar QR')}</span>
                          </a>
                        </div>
                      </div>

                      {paymentMethod.steps && paymentMethod.steps.length > 0 && (
                        <ol className="pt-4 border-t border-white/[0.1] space-y-2 text-xs text-slate-300">
                          {paymentMethod.steps.map((stepText, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <span className="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-200 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed">{t(stepText)}</span>
                            </li>
                          ))}
                        </ol>
                      )}

                      <div className="pt-4 border-t border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                          <Coins className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                          <span>{t('¿Prefieres pagar con otra criptomoneda distinta a USDT?')}</span>
                        </div>
                        <a
                          href={otherCryptoWhatsAppUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-testid="other-crypto-whatsapp-btn"
                          className="btn-interactive min-h-[38px] px-4 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.16] text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{t('Otra cripto por WhatsApp')}</span>
                        </a>
                      </div>
                    </div>
                  ) : hasAccountNumber && paymentMethod ? (
                    <div className="rounded-[20px] bg-gradient-to-br from-blue-950/75 via-[#0b1732]/85 to-[#081227]/90 border border-sky-400/30 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 block">
                            {isBancolombia
                              ? t('Cuenta destino (Nequi para transferir desde Bancolombia):')
                              : t('Debes pagar a esta cuenta de Nequi:')}
                          </span>
                          <div className="font-mono text-2xl sm:text-[26px] font-extrabold text-white tracking-wide">
                            {paymentMethod.identifier}
                          </div>
                          {paymentMethod.accountHolder && (
                            <div className="text-sm text-slate-200 font-semibold">
                              {t('A nombre de:')}{' '}
                              <span className="text-white font-bold">
                                {paymentMethod.accountHolder}
                              </span>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            void copyText(
                              (paymentMethod.identifier || '').replace(/\s+/g, ''),
                              setCopiedAccount
                            )
                          }
                          className="min-h-[44px] px-4 rounded-full border border-sky-400/45 bg-sky-400/20 hover:bg-sky-400/30 text-xs font-bold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                        >
                          {copiedAccount ? (
                            <>
                              <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                              <span className="text-emerald-200">{t('¡Número copiado!')}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" aria-hidden="true" />
                              <span>{t('Copiar número')}</span>
                            </>
                          )}
                        </button>
                      </div>

                      {isBancolombia && paymentMethod.steps && paymentMethod.steps.length > 0 && (
                        <div className="pt-3 border-t border-white/[0.1] space-y-2.5">
                          <span className="text-xs font-bold text-sky-300 block">
                            {t('Pasos para enviar desde Bancolombia a Nequi:')}
                          </span>
                          <ol className="space-y-2 text-xs text-slate-300">
                            {paymentMethod.steps.map((stepText, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/35 text-sky-200 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                  {idx + 1}
                                </span>
                                <span className="leading-relaxed">{t(stepText)}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      <div className="pt-3 border-t border-white/[0.1] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-300">
                          {t('Monto exacto a mandar:')}
                        </span>
                        <span className="font-mono text-base sm:text-lg font-extrabold text-sky-300 tabular-nums">
                          {totalLabel}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {t('Solicita los datos oficiales de pago por correo.')}
                    </p>
                  )}

                  {/* Resumen compacto de la recarga */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white/[0.03] border border-white/[0.09] rounded-xl p-3.5">
                    <div className="space-y-1">
                      <span className="text-slate-400 block">{t(info.accountLabel)}:</span>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-white break-all text-sm">
                          {draft.playerId}
                        </span>
                        <button
                          type="button"
                          data-testid="copy-player-id-btn"
                          onClick={() => void copyText(draft.playerId, setCopiedPlayerId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-bold text-sky-200 cursor-pointer transition-colors"
                        >
                          {copiedPlayerId ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                              <span>{t('¡Copiado!')}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>{t('Copiar ID')}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-400 block">{t('Recarga:')}</span>
                      <span className="font-bold text-white text-sm block">{draft.packageName}</span>
                      <span className="text-[11px] text-slate-400 block">
                        {t('País:')} {t(draft.countryLabel || 'Colombia')}
                      </span>
                    </div>

                    {draft.verifiedName && (
                      <div className="sm:col-span-2 pt-2 border-t border-white/[0.07] flex items-center justify-between gap-2">
                        <span className="text-slate-400">{t('Cuenta (beta):')}</span>
                        <span className="font-bold text-emerald-300 [overflow-wrap:anywhere]">
                          {draft.verifiedName}
                        </span>
                      </div>
                    )}

                    {draft.game === 'roblox' && typeof draft.robloxTwoFactor === 'boolean' && (
                      <div className="sm:col-span-2 pt-2 border-t border-white/[0.07] flex items-center justify-between gap-2">
                        <span className="text-slate-400">{t('Verificación 2 pasos:')}</span>
                        <span
                          className={`font-bold ${
                            draft.robloxTwoFactor ? 'text-emerald-300' : 'text-sky-200'
                          }`}
                        >
                          {draft.robloxTwoFactor ? t('Sí, activada') : t('No, desactivada')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="step-to-upload-btn"
                  onClick={() => goToStep('upload')}
                  className="group w-full min-h-[52px] px-5 rounded-full btn-primary-nuvem text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t('Ya pagué, subir comprobante')}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            {/* ETAPA 2: SUBIR COMPROBANTE */}
            {step === 'upload' && (
              <div className="space-y-4">
                <div className="p-4 sm:p-5 rounded-[20px] bg-white/[0.04] border border-white/[0.12] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sky-300 uppercase tracking-wider">
                      {t('2. Sube tu comprobante')}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      JPG, PNG, WebP · {t('Máx. 1,5 MB')}
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    onChange={handleInputChange}
                    className="sr-only"
                    aria-label={t('Seleccionar captura del comprobante')}
                    data-testid="proof-file-input"
                  />

                  {!compressed ? (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`rounded-2xl border-2 border-dashed p-7 sm:p-9 text-center transition-colors space-y-3 ${
                        isDragging
                          ? 'border-sky-400 bg-sky-500/10'
                          : 'border-sky-400/25 bg-white/[0.02] hover:border-sky-400/55'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 mx-auto">
                        {isCompressing ? (
                          <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
                        ) : (
                          <UploadCloud className="w-6 h-6" aria-hidden="true" />
                        )}
                      </div>

                      <p className="text-sm font-bold text-white">
                        {isCompressing
                          ? t('Optimizando captura...')
                          : t('Carga la captura de tu pago')}
                      </p>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isCompressing}
                        className="btn-interactive min-h-[44px] px-5 rounded-full border border-sky-400/40 bg-blue-500/20 hover:bg-blue-500/30 text-xs font-bold text-sky-100 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <ImagePlus className="w-4 h-4" aria-hidden="true" />
                        <span>{t('Elegir imagen de la galería')}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="rounded-[20px] overflow-hidden border border-emerald-400/35 bg-[#040914] p-2 flex flex-col items-center">
                        <img
                          src={compressed.previewUrl}
                          alt={t('Vista previa del comprobante')}
                          data-testid="proof-preview-image"
                          className="max-h-72 w-auto rounded-[14px] object-contain"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {t('Captura lista')} · {compressed.width}×{compressed.height} px ·{' '}
                            {sizeMB} MB
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isCompressing}
                          className="min-h-[38px] px-4 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('Cambiar captura')}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-400/40 text-xs sm:text-sm text-rose-200 flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col-reverse sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => goToStep('pay')}
                    className="min-h-[48px] px-5 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.12] text-xs sm:text-sm font-bold text-slate-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t('Ver datos de pago')}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="step-to-whatsapp-btn"
                    disabled={!compressed || isCompressing}
                    onClick={() => goToStep('whatsapp')}
                    className="group flex-1 min-h-[52px] px-5 rounded-full btn-primary-nuvem text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>{t('Continuar a WhatsApp')}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            )}

            {/* ETAPA 3: ENLACE DE WHATSAPP (SOLO DESPUÉS DE CARGAR COMPROBANTE) */}
            {step === 'whatsapp' && (
              <div className="space-y-4">
                <div className="p-4 sm:p-5 rounded-[20px] bg-white/[0.04] border border-emerald-400/30 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400/45 flex items-center justify-center text-emerald-300 shrink-0">
                      <Check className="w-5 h-5 stroke-[3]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-display text-base sm:text-lg font-extrabold text-white">
                        {t('¡Comprobante listo!')}
                      </h2>
                      <p className="text-xs text-slate-300">
                        {t('Copia tu ID si lo necesitas y abre el chat de WhatsApp para completar tu recarga.')}
                      </p>
                    </div>
                  </div>

                  {/* Vista rápida del comprobante + ID copiable */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-[#071022]/85 border border-white/[0.1] p-3.5">
                    {compressed && (
                      <img
                        src={compressed.previewUrl}
                        alt={t('Vista previa del comprobante')}
                        className="w-20 h-20 rounded-xl object-cover border border-white/[0.15] shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0 w-full space-y-2 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span className="text-xs text-slate-400">{t('ID de jugador:')}</span>
                        <span className="font-mono text-sm font-bold text-white break-all">
                          {draft.playerId}
                        </span>
                        <button
                          type="button"
                          data-testid="copy-player-id-btn"
                          onClick={() => void copyText(draft.playerId, setCopiedPlayerId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-bold text-sky-200 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                        >
                          {copiedPlayerId ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                              <span>{t('¡Copiado!')}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" aria-hidden="true" />
                              <span>{t('Copiar ID')}</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-slate-400">
                        {draft.packageName} · {totalLabel} · {draft.paymentMethodName}
                      </p>
                    </div>
                  </div>

                  {/* Mensaje prearmado para WhatsApp con botón copiar */}
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.1] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                        {t('Mensaje listo para WhatsApp')}
                      </span>
                      <button
                        type="button"
                        data-testid="copy-wa-message-btn"
                        onClick={() => void copyText(orderMessage, setCopiedMessage)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.15] text-[11px] font-bold text-sky-200 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                      >
                        {copiedMessage ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                            <span>{t('¡Mensaje copiado!')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" aria-hidden="true" />
                            <span>{t('Copiar mensaje')}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="font-mono text-[11px] text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                      {orderMessage}
                    </pre>
                  </div>

                  {/* Acciones principales a WhatsApp */}
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <a
                      href={whatsappOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="send-whatsapp-btn"
                      className="btn-interactive flex-1 min-h-[52px] px-5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-sm font-extrabold text-slate-950 flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40"
                    >
                      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>{t('Enviar pedido por WhatsApp')}</span>
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>

                    {canShareFile && compressed && (
                      <button
                        type="button"
                        onClick={() => void handleShareWithPhoto()}
                        data-testid="share-photo-btn"
                        className="btn-interactive min-h-[52px] px-5 rounded-full border border-sky-400/45 bg-blue-500/20 hover:bg-blue-500/30 text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
                      >
                        <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t('Enviar foto + texto')}</span>
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed text-center">
                    {t('Se abrirá el chat con tu mensaje listo. Si tu dispositivo no adjunta la foto automáticamente, solo agrégala dentro del chat.')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => goToStep('upload')}
                    className="min-h-[42px] px-4 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-slate-200 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t('Cambiar captura')}</span>
                  </button>
                </div>
              </div>
            )}

          {/* Pie de apoyo y retorno */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
                <span>{t('Atención directa sin intermediarios')}</span>
              </span>
              <a
                href={supportMailUrl}
                className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 underline underline-offset-2"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('Contacto')}</span>
              </a>
            </div>

            <button
              type="button"
              onClick={onCancelDraft}
              className="min-h-[42px] px-4 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-slate-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('Volver a la tienda')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
