# Nuvem Shop — Storefront LATAM

Tienda digital de recargas para **Colombia, México, Estados Unidos y todo LATAM** (Free Fire, Roblox, Estrellas de Telegram, Discord y planes Netflix / CapCut).

## Arquitectura actual

- **Frontend estático**: React 19 + Vite 8 + TypeScript + Tailwind CSS.
- **Países y monedas**: Selector de país en el encabezado (`Colombia` en COP; `México`, `Estados Unidos` y `Otro` en USD).
- **Pagos**: Nequi y Bancolombia a Nequi (Colombia), y **Binance Pay (USDT)** con QR limpio para todo LATAM (más opción directa por WhatsApp para otras criptomonedas).
- **Flujo de pedidos (sin Telegram ni Redis)**: Después de cargar la captura del comprobante, el usuario puede copiar su ID de jugador o mensaje con un toque y abrir directamente el chat de **WhatsApp (`+57 301 420 0366`)** (en móviles compatibles también permite compartir foto + texto usando Web Share API).
- **Verificador de ID Free Fire (Beta)**: Proxy en `/cloudflare-worker/` (solo AuraFFX, caché de 10 minutos por UID y límite de consultas con KV `FF_RL`). Es opcional y no bloquea la compra.

## Comandos

```bash
npm run dev      # Servidor local
npm run test     # Pruebas unitarias
npm run lint     # Verificación de tipos TypeScript
npm run build    # Compilación de producción
```
