import React, { useState } from 'react';
import { ChevronDown, ExternalLink, HelpCircle, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  getGeneralWhatsAppLink,
  getSupportMailtoLink,
  safeExternalHref,
} from '../utils/rechargeLogic.ts';
import { useI18n } from '../i18n.tsx';
import { SnowCap } from './SnowCap.tsx';

export const TrustAndFaqSection: React.FC = () => {
  const { t } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const guaranteeMailtoUrl = safeExternalHref(
    getSupportMailtoLink(
      'Consulta de pago y comprobante — Nuvem Shop',
      'Hola equipo Nuvem Shop,\n\nYa envié mi pago y tengo mi comprobante. ¿Me ayudan con mi recarga?\n\nPedido / Usuario:'
    )
  );

  const guaranteeWhatsappUrl = safeExternalHref(
    getGeneralWhatsAppLink(
      'Hola Nuvem Shop, ya envié mi pago y tengo mi comprobante. Quiero agilizar mi recarga.'
    )
  );

  const faqs = [
    {
      q: t('¿Cómo envío mi comprobante y cuánto demora?'),
      a: t('Después de pagar, carga tu captura y toca "Enviar pedido por WhatsApp". Se abre el chat con tu pedido e ID listos para atenderte al instante y procesar tu recarga.'),
    },
    {
      q: t('¿Qué países y métodos de pago aceptan?'),
      a: t('Atendemos Colombia, México y todo LATAM. En Colombia puedes pagar por Nequi o Bancolombia; para cualquier país aceptamos Binance Pay (USDT) y otras criptomonedas coordinando por WhatsApp.'),
    },
    {
      q: t('¿Es seguro? ¿Piden mi contraseña o acceso a mi cuenta?'),
      a: t('Nunca. Solo necesitamos tu ID público o usuario. Si ya pagaste y tienes comprobante, tu entrega está garantizada.'),
    },
  ];

  const toggleFaq = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" className="max-w-5xl mx-auto px-4 sm:px-6 pb-10 sm:pb-12 space-y-4 sm:space-y-5">
      {/* Garantía de pago y entrega por comprobante */}
      <div className="relative liquid-glass rounded-[24px] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <SnowCap variant="wide" />
        <div className="flex items-start gap-3 max-w-xl">
          <div className="w-10 h-10 rounded-[14px] bg-sky-500/15 border border-sky-400/40 flex items-center justify-center text-sky-300 shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 block">
              {t('Garantía Nuvem Shop')}
            </span>
            <h2 className="font-display text-sm sm:text-base font-extrabold text-white leading-snug">
              {t('¿Ya mandaste el dinero y tienes tu comprobante?')}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              {t('Tu pago está seguro. Si necesitas ayuda con tu pedido, escríbenos.')}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <a
            href={guaranteeWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-interactive w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 hover:brightness-110 text-xs font-bold text-slate-950 inline-flex items-center justify-center gap-2 text-center sm:whitespace-nowrap shadow-md shadow-emerald-950/40"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="leading-snug">{t('Ir a WhatsApp')}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-90" aria-hidden="true" />
          </a>

          <a
            href={guaranteeMailtoUrl}
            className="btn-interactive w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-full border border-white/[0.16] bg-white/[0.07] hover:bg-white/[0.14] text-xs font-bold text-slate-100 inline-flex items-center justify-center gap-2 text-center sm:whitespace-nowrap"
          >
            <Mail className="w-4 h-4 shrink-0 text-sky-300" aria-hidden="true" />
            <span className="leading-snug">{t('Contacto')}</span>
          </a>
        </div>
      </div>

      {/* Preguntas frecuentes */}
      <div className="liquid-glass-soft rounded-[24px] p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
          <h2 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
            {t('Preguntas Frecuentes')}
          </h2>
        </div>

        <div className="space-y-2">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-[18px] border transition-colors overflow-hidden ${
                  isOpen
                    ? 'bg-sky-500/[0.1] border-sky-400/50 shadow-md shadow-blue-950/40'
                    : 'bg-white/[0.04] border-white/[0.12] hover:border-white/25'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-display text-xs sm:text-sm font-bold text-white tracking-tight">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-sky-400 transition-transform duration-150 shrink-0 ${
                      isOpen ? 'rotate-180 text-sky-300' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 text-xs text-slate-300 leading-relaxed border-t border-blue-400/10 pt-2.5">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
