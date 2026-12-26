import React, { useState } from 'react';
import {
  Award,
  Clock,
  Coins,
  Gem,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Tag,
  Trophy,
} from 'lucide-react';
import { getSupportMailtoLink, safeExternalHref } from '../utils/rechargeLogic.ts';
import { useI18n } from '../i18n.tsx';
import { SnowCap } from './SnowCap.tsx';

type ProgramTab = 'how' | 'preview' | 'rules';

function normalizePreviewCode(raw: string): string {
  const cleaned = raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 14);
  return cleaned || 'NUVEMCREATOR';
}

export const CollaboratorsProgramSection: React.FC = () => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<ProgramTab>('how');
  const [sampleHandle, setSampleHandle] = useState('NUVEMCREATOR');

  const previewCode = normalizePreviewCode(sampleHandle);
  const interestMailtoUrl = safeExternalHref(
    getSupportMailtoLink(
      'Programa de Colaboradores Nuvem Shop — Aviso de lanzamiento',
      'Hola equipo Nuvem Shop,\n\nMe interesa participar en el futuro Programa de Colaboradores cuando esté disponible.\n\nMi red / comunidad:'
    )
  );

  return (
    <div
      id="colaboradores"
      aria-labelledby="collaborators-heading"
      className="relative liquid-glass rounded-[22px] sm:rounded-[24px] p-4 sm:p-6 space-y-4"
    >
      <SnowCap variant="wide" />

      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1.5 text-sky-300 uppercase tracking-wider">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('Próximamente · Aún no disponible')}</span>
            </span>
          </div>

          <h1
            id="collaborators-heading"
            className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight text-balance"
          >
            {t('Programa de Colaboradores')}
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {t('Pronto podrás recomendar Nuvem Shop con tu propio código y ganar beneficios por cada recarga entregada. Por ahora esta función aún no está activa.')}
          </p>
        </div>

        <span className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-[11px] font-bold text-sky-200 whitespace-nowrap shrink-0">
          <LockKeyhole className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
          <span>{t('En preparación')}</span>
        </span>
      </div>

      {/* Selector segmentado */}
      <div
        role="tablist"
        aria-label={t('Secciones del programa de colaboradores')}
        className="ios-segmented-track grid grid-cols-3 gap-1 p-1 rounded-[16px]"
      >
        {(
          [
            { id: 'how', label: t('Cómo funciona') },
            { id: 'preview', label: t('Vista previa') },
            { id: 'rules', label: t('Beneficios') },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[38px] px-1.5 sm:px-3 py-1.5 rounded-[12px] text-[11px] sm:text-xs font-bold leading-tight text-center transition-colors cursor-pointer ${
                active
                  ? 'ios-segmented-pill-active'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Contenido por pestaña */}
      {activeTab === 'how' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 space-y-2">
            <div className="w-8 h-8 rounded-[10px] bg-blue-500/20 border border-sky-400/35 text-sky-300 flex items-center justify-center">
              <Tag className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="font-display text-sm font-bold text-white leading-snug">
              {t('1. Recibe tu código exclusivo')}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('Al abrir el programa tendrás un código propio (ej. NUVEMCREATOR) con descuento en diamantes para tu comunidad.')}
            </p>
          </div>

          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 space-y-2">
            <div className="w-8 h-8 rounded-[10px] bg-blue-500/20 border border-sky-400/35 text-sky-300 flex items-center justify-center">
              <Coins className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="font-display text-sm font-bold text-white leading-snug">
              {t('2. Acumula puntos por recarga')}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('Cada compra entregada donde usen tu código suma puntos automáticos a tu perfil de colaborador.')}
            </p>
          </div>

          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 space-y-2">
            <div className="w-8 h-8 rounded-[10px] bg-blue-500/20 border border-sky-400/35 text-sky-300 flex items-center justify-center">
              <Gem className="w-4 h-4" aria-hidden="true" />
            </div>
            <h2 className="font-display text-sm font-bold text-white leading-snug">
              {t('3. Reclama diamantes y sorteos')}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('Canjea tus puntos por diamantes, gana reconocimiento de Nuvem GG y entra en sorteos (deshabilitado por ahora).')}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'preview' && (
        <div className="liquid-glass-soft rounded-[18px] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="space-y-2">
              <label
                htmlFor="collab-preview-input"
                className="text-xs font-bold text-slate-200 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                <span>{t('Simula cómo se verá tu código de colaborador')}</span>
              </label>
              <input
                id="collab-preview-input"
                type="text"
                value={sampleHandle}
                onChange={(e) =>
                  setSampleHandle(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, '')
                      .slice(0, 14)
                  )
                }
                placeholder={t('Escribe un nombre o apodo de prueba')}
                autoCapitalize="characters"
                className="w-full min-h-[44px] px-3.5 rounded-[14px] bg-white/[0.06] border border-white/[0.14] focus:border-sky-400 text-white placeholder-slate-400/75 font-mono text-sm outline-none"
              />
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t('Por ahora no aceptamos registros ni códigos de colaborador activos; esta es solo una vista previa informativa.')}
              </p>
            </div>

            <div className="rounded-[16px] bg-[#071022]/85 border border-white/[0.12] p-3.5 sm:p-4 space-y-2.5">
              <span className="text-[11px] font-semibold text-slate-400 block">
                {t('Tu código futuro se vería así:')}
              </span>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg sm:text-xl font-extrabold tracking-wider text-sky-300">
                  {previewCode}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  {t('Aún inactivo · No válido para pagos todavía')}
                </span>
              </div>
              <button
                type="button"
                disabled
                className="w-full min-h-[40px] px-4 py-2 rounded-full bg-white/[0.05] border border-white/[0.1] text-xs font-bold leading-tight text-center text-slate-400 flex items-center justify-center gap-1.5 cursor-not-allowed"
              >
                <LockKeyhole className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('Registro de colaboradores no disponible por ahora')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 flex items-start gap-3">
            <Tag className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xs sm:text-sm font-bold text-white">
                {t('Código exclusivo con descuento en diamantes')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Tus amigos y seguidores obtienen descuento especial en Diamantes Free Fire usando tu código.')}
              </p>
            </div>
          </div>

          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 flex items-start gap-3">
            <Coins className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xs sm:text-sm font-bold text-white">
                {t('Acumulación de puntos')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Cada compra real verificada y entregada con tu código acumula puntos en tu cuenta.')}
              </p>
            </div>
          </div>

          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 flex items-start gap-3">
            <Gem className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xs sm:text-sm font-bold text-white">
                {t('Canje y reclamo de diamantes')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Podrás reclamar paquetes de diamantes directos a tu UID usando los puntos acumulados.')}
              </p>
            </div>
          </div>

          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 flex items-start gap-3">
            <Trophy className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xs sm:text-sm font-bold text-white">
                {t('Participación en sorteos de diamantes')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Acceso prioritario a sorteos periódicos de diamantes exclusivos para colaboradores.')}
              </p>
            </div>
          </div>

          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 flex items-start gap-3">
            <Award className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xs sm:text-sm font-bold text-white">
                {t('Reconocimiento por Nuvem GG')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Insignia, menciones oficiales y respaldo directo de Nuvem GG para tu comunidad o canal.')}
              </p>
            </div>
          </div>

          <div className="liquid-glass-soft rounded-[18px] p-3.5 sm:p-4 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="font-display text-xs sm:text-sm font-bold text-white">
                {t('Reglas claras y 100% seguro')}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t('Sin contraseñas ni accesos privados; solo cuentan recargas reales entregadas, sin duplicados.')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Pie del bloque */}
      <div className="pt-2 border-t border-white/[0.1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
        <span className="text-slate-400 leading-snug">
          {t('Por ahora no está habilitado el registro ni el pago por código de colaborador.')}
        </span>

        <a
          href={interestMailtoUrl}
          className="self-start sm:self-auto min-h-[38px] px-3.5 rounded-full border border-white/[0.16] bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t('Consultar lanzamiento')}</span>
        </a>
      </div>
    </div>
  );
};
