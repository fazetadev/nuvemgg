import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { CheckoutPanel } from './components/CheckoutPanel.tsx';
import { PurchaseSummarySidebar } from './components/PurchaseSummarySidebar.tsx';
import { PaymentProofView } from './components/PaymentProofView.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Footer } from './components/Footer.tsx';
import { SeasonalBackdrop } from './components/SeasonalBackdrop.tsx';
import { CollaboratorsProgramSection } from './components/CollaboratorsProgramSection.tsx';
import { TrustAndFaqSection } from './components/TrustAndFaqSection.tsx';
import type { PlatformSelection, SocialBrand } from './components/GameSelector.tsx';
import type {
  CatalogTab,
  DiamondPackage,
  GameId,
  PaymentMethod,
  PendingOrderDraft,
  RobloxAccountTier,
} from './types/store.ts';
import {
  calculateOrderPricing,
  clearPendingOrderDraft,
  findPackageByGameAndId,
  findPaymentMethodById,
  generateOrderId,
  getPackageLabel,
  getPaymentMethodsForCountry,
  getPendingOrderDraft,
  getSupportMailtoLink,
  safeExternalHref,
  ROBLOX_NO_2FA_ALLOWED_PACKAGE_ID,
  ROBLOX_PACKAGES,
  savePendingOrderDraft,
  validateAccount,
  validateRobloxTwoFactorSelection,
} from './utils/rechargeLogic.ts';
import { getRoutePathForTab, isProgramPath, resolveRouteMeta } from './config/routes.ts';
import { verifyFreeFireId, type VerifiedFfProfile } from './utils/ffVerifier.ts';
import { useI18n } from './i18n.tsx';

type CheckoutStage = 'form' | 'proof';

export default function App() {
  const { t, formatPrice, country, countryLabel } = useI18n();

  const initialRawPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const initialIsProgram = isProgramPath(initialRawPath);
  const initialRoute = resolveRouteMeta(initialRawPath);
  const initialDraft = initialIsProgram ? null : getPendingOrderDraft();

  const [pathname, setPathname] = useState<string>(initialRoute.path);
  const [isProgramView, setIsProgramView] = useState<boolean>(initialIsProgram);
  const [game, setGame] = useState<GameId | 'telegram'>(
    initialRoute.tab === 'telegram'
      ? 'telegram'
      : initialRoute.tab === 'roblox'
      ? 'roblox'
      : 'freefire'
  );
  const [activeTab, setActiveTab] = useState<CatalogTab>(initialRoute.tab);
  const [socialBrand, setSocialBrand] = useState<SocialBrand>(initialRoute.socialBrand ?? 'all');
  const [robloxTier, setRobloxTier] = useState<RobloxAccountTier>('+18');
  const [robloxTwoFactor, setRobloxTwoFactor] = useState<boolean | null>(null);
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [verifiedFfProfile, setVerifiedFfProfile] = useState<VerifiedFfProfile | null>(null);
  const [isVerifyingFf, setIsVerifyingFf] = useState(false);
  const [ffVerifySlow, setFfVerifySlow] = useState(false);
  const [ffVerifyError, setFfVerifyError] = useState<string | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<DiamondPackage | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);
  const [isCheckoutVisible, setIsCheckoutVisible] = useState<boolean>(Boolean(initialDraft));
  const [checkoutStage, setCheckoutStage] = useState<CheckoutStage>(
    initialDraft ? 'proof' : 'form'
  );
  const [pendingDraft, setPendingDraft] = useState<PendingOrderDraft | null>(initialDraft);
  const [error, setError] = useState<string | null>(null);

  const routeMeta = resolveRouteMeta(pathname);
  const pricing = selectedPackage ? calculateOrderPricing(selectedPackage) : null;

  // Sincroniza título y meta description en rutas de tienda
  useEffect(() => {
    document.title = routeMeta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', routeMeta.description);
    }
  }, [routeMeta]);

  // Mantiene el método de pago compatible con el país seleccionado (MX/US/Otro = solo Binance)
  useEffect(() => {
    const allowed = getPaymentMethodsForCountry(country);
    const binance = allowed.find((m) => m.id === 'binance') ?? allowed[0] ?? null;

    if (selectedPayment && !allowed.some((m) => m.id === selectedPayment.id)) {
      setSelectedPayment(binance);
    }

    setPendingDraft((prev) => {
      if (!prev) return prev;
      if (prev.country === country && allowed.some((m) => m.id === prev.paymentMethodId)) {
        return prev;
      }
      const nextMethod =
        allowed.find((m) => m.id === prev.paymentMethodId) ?? binance;
      if (!nextMethod) return prev;
      const updated: PendingOrderDraft = {
        ...prev,
        country,
        countryLabel,
        paymentMethodId: nextMethod.id,
        paymentMethodName: nextMethod.name,
      };
      savePendingOrderDraft(updated);
      return updated;
    });
  }, [country, countryLabel, selectedPayment]);

  // Navegación del historial del navegador (Back/Forward)
  useEffect(() => {
    const onPopState = () => {
      const rawPath = window.location.pathname;
      const program = isProgramPath(rawPath);
      const nextRoute = resolveRouteMeta(rawPath);
      setPathname(nextRoute.path);
      setIsProgramView(program);
      if (program) {
        setIsCheckoutVisible(false);
        setCheckoutStage('form');
        return;
      }
      setActiveTab(nextRoute.tab);
      setSocialBrand(nextRoute.tab === 'social' ? (nextRoute.socialBrand ?? 'netflix') : 'all');
      if (nextRoute.tab === 'freefire' || nextRoute.tab === 'roblox' || nextRoute.tab === 'telegram') {
        setGame(nextRoute.tab);
      }
      setSelectedPackage(null);
      setRobloxTwoFactor(null);
      setTwoFactorError(null);
      const savedDraft = getPendingOrderDraft();
      if (savedDraft) {
        setPendingDraft(savedDraft);
        setIsCheckoutVisible(true);
        setCheckoutStage('proof');
      } else {
        setPendingDraft(null);
        setIsCheckoutVisible(false);
        setCheckoutStage('form');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Garantiza scroll al inicio en cada pantalla del checkout (móvil y escritorio)
  useEffect(() => {
    if (!isCheckoutVisible) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      raf2 = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        if (checkoutStage === 'form' && window.innerWidth >= 768) {
          document.getElementById('player-id')?.focus({ preventScroll: true });
        }
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [isCheckoutVisible, checkoutStage]);

  const handleSelectTab = (next: CatalogTab, nextBrand: SocialBrand = 'all') => {
    const resolvedBrand: SocialBrand =
      next === 'social' ? (nextBrand === 'all' ? 'netflix' : nextBrand) : 'all';
    const targetPath = getRoutePathForTab(next, resolvedBrand);
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
      setPathname(targetPath);
    }
    if (
      next === activeTab &&
      (next !== 'social' || resolvedBrand === socialBrand) &&
      !isCheckoutVisible &&
      !isProgramView
    ) {
      return;
    }
    setIsProgramView(false);
    setActiveTab(next);
    setSocialBrand(resolvedBrand);
    setPlayerId('');
    setVerifiedFfProfile(null);
    setIsVerifyingFf(false);
    setFfVerifySlow(false);
    setFfVerifyError(null);
    setRobloxTwoFactor(null);
    setTwoFactorError(null);
    setError(null);
    setSelectedPackage(null);
    setIsCheckoutVisible(false);
    setCheckoutStage('form');
    if (next === 'freefire' || next === 'roblox' || next === 'telegram') {
      setGame(next);
    }
  };

  const handleSelectGame = (selection: PlatformSelection) => {
    if (selection === 'netflix' || selection === 'capcut') {
      handleSelectTab('social', selection);
      return;
    }
    handleSelectTab(selection);
  };

  const handleGoHome = () => {
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
      window.history.pushState(null, '', '/');
      setPathname('/');
    }
    setIsProgramView(false);
    setActiveTab('freefire');
    setSocialBrand('all');
    setGame('freefire');
    setRobloxTwoFactor(null);
    setTwoFactorError(null);
    setIsCheckoutVisible(false);
    setCheckoutStage('form');
    setError(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenProgram = () => {
    if (typeof window !== 'undefined' && window.location.pathname !== '/programa') {
      window.history.pushState(null, '', '/programa');
      setPathname('/programa');
    }
    setIsProgramView(true);
    setIsCheckoutVisible(false);
    setCheckoutStage('form');
    setError(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleStartCheckout = () => {
    if (!selectedPackage) return;
    const allowed = getPaymentMethodsForCountry(country);
    if (
      !selectedPayment ||
      selectedPayment.comingSoon ||
      !allowed.some((m) => m.id === selectedPayment.id)
    ) {
      const defaultMethod = allowed.find((m) => !m.comingSoon) ?? null;
      if (defaultMethod) setSelectedPayment(defaultMethod);
    }
    setCheckoutStage('form');
    setIsCheckoutVisible(true);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleBackToPackages = () => {
    setIsCheckoutVisible(false);
    setCheckoutStage('form');
    setError(null);
    window.requestAnimationFrame(() => {
      document.getElementById('recargas')?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  };

  const handleCancelDraft = () => {
    clearPendingOrderDraft();
    setPendingDraft(null);
    setIsCheckoutVisible(false);
    setCheckoutStage('form');
    setSelectedPackage(null);
    setSelectedPayment(null);
    setPlayerId('');
    setVerifiedFfProfile(null);
    setIsVerifyingFf(false);
    setFfVerifySlow(false);
    setFfVerifyError(null);
    setRobloxTwoFactor(null);
    setTwoFactorError(null);
    setError(null);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleEditDraft = () => {
    if (pendingDraft) {
      const pkg = findPackageByGameAndId(pendingDraft.game, pendingDraft.packageId);
      const pm = findPaymentMethodById(pendingDraft.paymentMethodId);
      setActiveTab(pendingDraft.game);
      if (pendingDraft.game === 'social') {
        setSocialBrand(
          pendingDraft.packageId.startsWith('capcut')
            ? 'capcut'
            : pendingDraft.packageId.startsWith('netflix')
            ? 'netflix'
            : 'all'
        );
      }
      if (
        pendingDraft.game === 'freefire' ||
        pendingDraft.game === 'roblox' ||
        pendingDraft.game === 'telegram'
      ) {
        setGame(pendingDraft.game);
      }
      if (pendingDraft.accountVariant) {
        setRobloxTier(pendingDraft.accountVariant);
      }
      setRobloxTwoFactor(
        typeof pendingDraft.robloxTwoFactor === 'boolean' ? pendingDraft.robloxTwoFactor : null
      );
      if (pkg) setSelectedPackage(pkg);
      if (pm && !pm.comingSoon) setSelectedPayment(pm);
      setPlayerId(pendingDraft.playerId);
    }
    clearPendingOrderDraft();
    setPendingDraft(null);
    setCheckoutStage('form');
    setTwoFactorError(null);
    setError(null);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const handleVerifyFreeFire = async () => {
    if (isVerifyingFf) return;
    setError(null);
    setFfVerifyError(null);
    setVerifiedFfProfile(null);
    setFfVerifySlow(false);
    setIsVerifyingFf(true);

    const slowTimer = window.setTimeout(() => {
      setFfVerifySlow(true);
    }, 5000);

    try {
      const outcome = await verifyFreeFireId(playerId);
      if (outcome.ok) {
        setVerifiedFfProfile(outcome.profile);
        setFfVerifyError(null);
      } else {
        setVerifiedFfProfile(null);
        setFfVerifyError(
          outcome.retryAfterSec
            ? t(outcome.message, { seconds: outcome.retryAfterSec })
            : t(outcome.message)
        );
      }
    } finally {
      window.clearTimeout(slowTimer);
      setIsVerifyingFf(false);
      setFfVerifySlow(false);
    }
  };

  const handleResetFfVerification = () => {
    setVerifiedFfProfile(null);
    setFfVerifyError(null);
    setPlayerId('');
    setError(null);
  };

  const handleProceedToProof = () => {
    const result = validateAccount(activeTab, playerId);
    if (!result.isValid) {
      setError(result.error || 'Revisa los datos de tu cuenta');
      return;
    }
    if (activeTab === 'roblox') {
      const twoFactorCheck = validateRobloxTwoFactorSelection(
        selectedPackage?.id,
        robloxTwoFactor
      );
      if (!twoFactorCheck.isValid) {
        setError(null);
        setTwoFactorError(
          t(
            twoFactorCheck.error ||
              'Por favor indica si tienes la verificación en dos pasos activada en Roblox'
          )
        );
        document.getElementById('roblox-two-factor-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
        return;
      }
    }
    if (!selectedPackage || !selectedPayment || selectedPayment.comingSoon) return;
    setError(null);
    setTwoFactorError(null);
    const orderPricing = calculateOrderPricing(selectedPackage);
    const basePkgLabel = getPackageLabel(selectedPackage, activeTab);
    const activeVerifiedName =
      activeTab === 'freefire' && verifiedFfProfile?.uid === playerId.trim()
        ? verifiedFfProfile.nombre
        : undefined;

    const draft: PendingOrderDraft = {
      draftId: generateOrderId(),
      game: activeTab,
      playerId: playerId.trim(),
      verifiedName: activeVerifiedName,
      country,
      countryLabel,
      packageId: selectedPackage.id,
      packageName: activeTab === 'roblox' ? `${basePkgLabel} (${robloxTier})` : basePkgLabel,
      diamonds: selectedPackage.diamonds,
      totalCOP: orderPricing.finalCOP,
      totalUSD: orderPricing.finalUSD,
      paymentMethodId: selectedPayment.id,
      paymentMethodName: selectedPayment.name,
      accountVariant: activeTab === 'roblox' ? robloxTier : undefined,
      robloxTwoFactor: activeTab === 'roblox' ? (robloxTwoFactor ?? undefined) : undefined,
      createdAt: new Date().toISOString(),
    };
    savePendingOrderDraft(draft);
    setPendingDraft(draft);
    setCheckoutStage('proof');
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };

  const currentCheckoutStep = checkoutStage === 'form' ? 2 : 3;
  const showMobileStickyBar = Boolean(!isProgramView && !isCheckoutVisible && selectedPackage && pricing);

  return (
    <div className="min-h-screen flex flex-col relative bg-[#050a14] text-slate-100">
      <SeasonalBackdrop />
      <Header
        onGoHome={handleGoHome}
        onOpenProgram={handleOpenProgram}
        isProgramActive={isProgramView}
      />

      <main className="flex-1 relative z-10">
        <ErrorBoundary
          title={t('Algo salió mal al mostrar esta pantalla')}
          description={t('Intenta recargar esta vista o regresa a la tienda para continuar sin perder tu compra.')}
          retryLabel={t('Reintentar')}
          homeLabel={t('Volver a la tienda')}
          onReset={handleCancelDraft}
        >
        {isProgramView ? (
          <section className="max-w-5xl mx-auto px-3 sm:px-6 pt-5 pb-12 space-y-4">
            <button
              type="button"
              onClick={handleGoHome}
              className="min-h-[40px] px-4 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-slate-100 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t('Volver a la tienda')}</span>
            </button>
            <CollaboratorsProgramSection />
          </section>
        ) : !isCheckoutVisible ? (
          <div key="catalog-view">
            <Hero
              routeMeta={routeMeta}
              activeTab={activeTab}
              socialBrand={socialBrand}
              game={game}
              selectedPackage={selectedPackage}
              finalPriceCOP={pricing?.finalCOP ?? null}
              finalPriceUSD={pricing?.finalUSD}
              onSelectGame={handleSelectGame}
              onSelectPackage={(pkg) => {
                setSelectedPackage(pkg);
                setError(null);
              }}
              onStartCheckout={handleStartCheckout}
            />

            <TrustAndFaqSection />
          </div>
        ) : (
          <section
            key={`checkout-${checkoutStage}`}
            id="checkout"
            className="scroll-mt-20 max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-16 sm:py-12 space-y-6"
          >
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={checkoutStage === 'proof' ? handleEditDraft : handleBackToPackages}
                className="min-h-[42px] px-4 rounded-full border border-white/[0.14] bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-slate-100 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>
                  {checkoutStage === 'proof' ? t('Modificar Datos') : t('Volver a paquetes')}
                </span>
              </button>
            </div>

            {/* Barra de progreso animada en 3 pasos */}
            <div className="liquid-glass-soft rounded-[22px] p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold">
                <div className="flex items-center gap-1.5 text-emerald-300 shrink-0">
                  <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </span>
                  <span>{t('Paquete')}</span>
                </div>

                <div
                  className={`flex items-center gap-1.5 shrink-0 ${
                    currentCheckoutStep > 2 ? 'text-emerald-300' : 'text-white'
                  }`}
                >
                  <span
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border flex items-center justify-center shrink-0 tabular-nums ${
                      currentCheckoutStep > 2
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                        : 'bg-blue-500/30 border-sky-400/70 text-sky-200'
                    }`}
                  >
                    {currentCheckoutStep > 2 ? <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : '2'}
                  </span>
                  <span>{t('Datos y pago')}</span>
                </div>

                <div
                  className={`flex items-center gap-1.5 shrink-0 ${
                    currentCheckoutStep === 3 ? 'text-sky-300' : 'text-slate-400'
                  }`}
                >
                  <span
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border flex items-center justify-center shrink-0 tabular-nums ${
                      currentCheckoutStep === 3
                        ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                        : 'bg-white/[0.04] border-white/15 text-slate-400'
                    }`}
                  >
                    3
                  </span>
                  <span>{t('Pago y comprobante')}</span>
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  style={{ width: checkoutStage === 'proof' ? '100%' : '62%' }}
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-blue-400 to-sky-300 transition-[width] duration-200"
                />
              </div>
            </div>

            {checkoutStage === 'form' && (
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
                <CheckoutPanel
                  game={activeTab}
                  robloxTier={activeTab === 'roblox' ? robloxTier : undefined}
                  onRobloxTierChange={activeTab === 'roblox' ? setRobloxTier : undefined}
                  robloxTwoFactor={activeTab === 'roblox' ? robloxTwoFactor : undefined}
                  onRobloxTwoFactorChange={
                    activeTab === 'roblox'
                      ? (enabled) => {
                          setRobloxTwoFactor(enabled);
                          const check = validateRobloxTwoFactorSelection(selectedPackage?.id, enabled);
                          setTwoFactorError(check.isValid ? null : t(check.error || ''));
                        }
                      : undefined
                  }
                  onSwitchToRobux400={
                    activeTab === 'roblox'
                      ? () => {
                          const pack400 = ROBLOX_PACKAGES.find(
                            (p) => p.id === ROBLOX_NO_2FA_ALLOWED_PACKAGE_ID
                          );
                          if (pack400) {
                            setSelectedPackage(pack400);
                            setTwoFactorError(null);
                            setError(null);
                          }
                        }
                      : undefined
                  }
                  twoFactorError={activeTab === 'roblox' ? twoFactorError : null}
                  playerId={playerId}
                  onPlayerIdChange={(id) => {
                    setPlayerId(id);
                    if (error) setError(null);
                    if (activeTab === 'freefire') {
                      if (ffVerifyError) setFfVerifyError(null);
                      if (verifiedFfProfile && verifiedFfProfile.uid !== id.trim()) {
                        setVerifiedFfProfile(null);
                      }
                    }
                  }}
                  verifiedFfProfile={activeTab === 'freefire' ? verifiedFfProfile : null}
                  isVerifyingFf={activeTab === 'freefire' ? isVerifyingFf : false}
                  ffVerifySlow={activeTab === 'freefire' ? ffVerifySlow : false}
                  ffVerifyError={activeTab === 'freefire' ? ffVerifyError : null}
                  onVerifyFf={activeTab === 'freefire' ? handleVerifyFreeFire : undefined}
                  onResetFfVerification={
                    activeTab === 'freefire' ? handleResetFfVerification : undefined
                  }
                  selectedPackage={selectedPackage}
                  selectedPayment={selectedPayment}
                  onSelectPayment={(method) => {
                    if (!method.comingSoon) setSelectedPayment(method);
                  }}
                  onProceed={handleProceedToProof}
                  error={error}
                />

                <div className="hidden lg:block">
                  <PurchaseSummarySidebar
                    game={activeTab}
                    robloxTier={activeTab === 'roblox' ? robloxTier : undefined}
                    robloxTwoFactor={activeTab === 'roblox' ? robloxTwoFactor : undefined}
                    selectedPackage={selectedPackage}
                    playerId={playerId}
                    verifiedFfName={
                      activeTab === 'freefire' && verifiedFfProfile?.uid === playerId.trim()
                        ? verifiedFfProfile.nombre
                        : null
                    }
                    selectedPayment={selectedPayment}
                    onProceed={handleProceedToProof}
                  />
                </div>
              </div>
            )}

            {checkoutStage === 'proof' && pendingDraft && (
              <PaymentProofView
                draft={pendingDraft}
                onCancelDraft={handleCancelDraft}
              />
            )}

            <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400 pt-2">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-sky-400" aria-hidden="true" />
                {t('Compra protegida')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LockKeyhole className="w-4 h-4 text-blue-300" aria-hidden="true" />
                {t('No pedimos contraseñas')}
              </span>
              <a
                href={safeExternalHref(getSupportMailtoLink('Soporte Nuvem Shop'))}
                className="inline-flex items-center gap-1.5 text-slate-300 hover:text-sky-300 transition-colors"
              >
                <Mail className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>{t('Contacto')}</span>
              </a>
            </div>
          </section>
        )}
        </ErrorBoundary>
      </main>

      <Footer onSelectTab={handleSelectTab} onOpenProgram={handleOpenProgram} />

      {/* Dock flotante inferior cuando hay paquete seleccionado */}
      {showMobileStickyBar && selectedPackage && pricing && (
        <div
          data-testid="mobile-floating-dock"
          className="sm:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-40 rounded-[22px] liquid-glass border border-white/20 px-4 py-2.5 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <div className="text-xs font-bold text-white leading-tight truncate">
              {getPackageLabel(selectedPackage, activeTab)}
            </div>
            <div className="font-display text-sm font-extrabold text-sky-300 tabular-nums whitespace-nowrap">
              {formatPrice(pricing.finalCOP, pricing.finalUSD)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleStartCheckout}
            className="min-h-[42px] px-4 rounded-full btn-primary-nuvem text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <span>{t('Continuar al pago')}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
