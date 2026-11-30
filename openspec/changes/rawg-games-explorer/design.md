# Design: RAWG Games Explorer

## Context

Una SPA en React pura que llame directamente a `https://api.rawg.io/api` obliga a incluir la `RAWG_API_KEY` en el código compilado del navegador, quedando expuesta en las herramientas de red y en el bundle JS. Asimismo, RAWG devuelve descripciones en formato HTML (`description`) y URLs externas (`website`, `background_image`) que suponen un vector XSS si se inyectan sin sanitización.

## Goals / Non-Goals

**Goals:**
- Ocultar `RAWG_API_KEY` detrás de un servidor proxy Express BFF (`server/index.js`).
- Sanitizar todo HTML y validar protocolos de URL antes de renderizar en React.
- Mantener una arquitectura modular en JavaScript puro (ES Modules), con ESLint y Vitest.

**Non-Goals:**
- Autenticación de usuarios o base de datos persistente.
- Despliegue específico en un proveedor cloud concreto (aunque `npm start` sirve cliente + API en un único proceso).

## Bloque Obligatorio de Seguridad

- **Gestión de secretos (`.env` y `.gitignore`)**: La `API_KEY` de RAWG nunca puede escribirse "a fuego" (*hardcoded*) en el código fuente ni subirse a GitHub. Se lee únicamente desde variables de entorno (`.env`) en el servidor, `.env` está bloqueado en `.gitignore` y se incluye `.env.example` como plantilla sin claves reales.
- **Prevención de XSS (Inyección de HTML)**: Al pintar descripciones o nombres provenientes de la API externa en el DOM, está prohibido usar `innerHTML` sin sanitizar; se emplea el renderizado seguro de React (escape automático equivalente a `textContent`) para nombres/metadatos y `DOMPurify` (`ALLOWED_TAGS` estricta y `ALLOWED_ATTR: []`) para descripciones HTML.
- **Seguridad de arquitectura (Frontend puro vs. Backend/Proxy)**: En una aplicación solo Frontend (HTML/JS o React estático) que llame directamente a RAWG, aunque se use `.env` en local, al compilar el frontend para el navegador la API Key viaja en la petición de red y cualquiera puede verla en las DevTools (`F12`). **Decisión arquitectónica**: NO asumimos ese límite; se implementa un **proxy backend BFF en Express (`server/index.js`)** para ocultar completamente `RAWG_API_KEY` en el servidor y aplicar `helmet`, `cors` restringido y `express-rate-limit`.

## Decisions

1. **Patrón Backend-for-Frontend (BFF) con Express + Vite Proxy**:
   - En desarrollo, `concurrently` lanza `server/index.js` (`:3001`) y `vite` (`:5173`), redirigiendo `/api/*` al proxy.
   - En producción, Express sirve los archivos estáticos de `dist/` y atiende `/api/*` bajo CSP estricta.
2. **Validación en frontera y caché TTL**:
   - `server/rawgClient.js` aplica listas blancas en `ordering`, expresiones regulares en `id`, `genres` y `platforms`, timeout de 10 s con `AbortSignal.timeout` y caché en memoria de 5 minutos (máximo 200 entradas).
3. **Sanitización en cliente con DOMPurify**:
   - `src/utils/sanitize.js` centraliza `sanitizeHtml`, `sanitizeExternalUrl`, `sanitizeImageUrl` y `sanitizeSearchInput` para que ningún componente renderice HTML o URLs sin validar.
