import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const STATIC_SEO_ROUTES = [
  {
    slug: 'diamantes-free-fire',
    title: 'Recargar Diamantes Free Fire por UID en LATAM | Nuvem Shop',
    description:
      'Compra diamantes Free Fire para Colombia, México, Estados Unidos y LATAM desde $3.000 COP / US$ 0.90. Solo con tu UID, sin contraseñas y pago por WhatsApp.',
    h1: 'Recargar Diamantes Free Fire por UID en LATAM',
    summary:
      'Paquetes de 110, 341, 572, 1.166, 2.398 y 6.160 diamantes (con bono incluido). Paga con Nequi, Bancolombia o Binance Pay (USDT / Cripto).',
  },
  {
    slug: 'robux-roblox',
    title: 'Comprar Robux Roblox +18 y -18 en LATAM | Nuvem Shop',
    description:
      'Recarga Robux para Roblox (+18 y -18) en Colombia, México, EE.UU. y LATAM desde $7.400 COP solo con tu usuario.',
    h1: 'Comprar Robux para Roblox +18 y -18 en LATAM',
    summary:
      'Paquetes de 200, 400, 800, 1.700, 2.000 y 4.500 Robux para cuentas +18 y -18. Nunca solicitamos tu contraseña.',
  },
  {
    slug: 'telegram',
    title: 'Comprar Estrellas de Telegram en LATAM | Nuvem Shop',
    description:
      'Recarga desde 100 hasta 10.000 Estrellas de Telegram para Colombia, México, EE.UU. y LATAM con atención directa por WhatsApp.',
    h1: 'Comprar Estrellas de Telegram en LATAM',
    summary:
      'Paquetes de 100, 250, 500, 1.000, 2.500 y 10.000 Estrellas de Telegram desde $7.000 COP.',
  },
  {
    slug: 'discord',
    title: 'Discord Server Boost 14x1 Mes y Tools en LATAM | Nuvem Shop',
    description:
      'Activa Server Boost 14 x 1 Mes ($12.000 COP) o Discord Tool Self-Bot Code ($30.000 COP) para todo LATAM.',
    h1: 'Servicios Discord en LATAM',
    summary:
      'Server Boost 14 x 1 Mes ($12.000 COP) y Discord Tool Self-Bot Code ($30.000 COP) con entrega digital.',
  },
  {
    slug: 'netflix-capcut',
    title: 'Planes Netflix y CapCut Pro en LATAM | Nuvem Shop',
    description:
      'Activa planes digitales Netflix Estándar, Netflix Premium, CapCut Estándar y CapCut Pro en todo LATAM.',
    h1: 'Planes Netflix y CapCut Pro en LATAM',
    summary:
      'Planes de entretenimiento y edición de video: Netflix Estándar ($14.000 COP), Netflix Premium ($28.000 COP), CapCut Estándar ($20.000 COP) y CapCut Pro ($40.000 COP).',
  },
];

function escapeHtmlAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'prerender-static-seo-routes',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const indexHtmlPath = path.join(distDir, 'index.html');
          if (fs.existsSync(indexHtmlPath)) {
            const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
            for (const route of STATIC_SEO_ROUTES) {
              const canonical = `https://nuvemgg.shop/${route.slug}`;
              const html = baseHtml
                .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlAttr(route.title)}</title>`)
                .replace(
                  /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
                  `<meta name="description" content="${escapeHtmlAttr(route.description)}" />`
                )
                .replace(
                  /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
                  `<link rel="canonical" href="${canonical}" />`
                )
                .replace(
                  /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
                  `<meta property="og:url" content="${canonical}" />`
                )
                .replace(
                  /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
                  `<meta property="og:title" content="${escapeHtmlAttr(route.title)}" />`
                )
                .replace(
                  /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
                  `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`
                )
                .replace(
                  /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
                  `<meta name="twitter:title" content="${escapeHtmlAttr(route.title)}" />`
                )
                .replace(
                  /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
                  `<meta name="twitter:description" content="${escapeHtmlAttr(route.description)}" />`
                )
                .replace(
                  /<noscript>[\s\S]*?<\/noscript>/i,
                  `<noscript><main style="max-width:860px;margin:40px auto;padding:24px;font-family:sans-serif;color:#f8fafc;background:#07060d;"><h1>${escapeHtmlAttr(route.h1)}</h1><p>${escapeHtmlAttr(route.summary)}</p><p><a href="/">Volver al inicio de Nuvem Shop</a></p></main></noscript>`
                );

              const routeDir = path.join(distDir, route.slug);
              fs.mkdirSync(routeDir, {recursive: true});
              fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/motion')) {
              return 'motion-vendor';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'icons-vendor';
            }
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
