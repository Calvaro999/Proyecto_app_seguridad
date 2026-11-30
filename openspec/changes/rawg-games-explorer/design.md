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

- **Protección de secretos**: `RAWG_API_KEY` reside exclusivamente en `.env` (excluido por `.gitignore`) y se inyecta únicamente en `server/rawgClient.js`. Prohibido usar prefijos `VITE_*` o exponer claves en respuestas HTTP.
- **Sanitización del DOM**: Todo HTML externo (`game.description`) se sanea con `DOMPurify` (`ALLOWED_TAGS` estricta y `ALLOWED_ATTR: []`). Toda URL externa o de imagen se valida por protocolo (`https:` / `http:`) bloqueando `javascript:` y `data:`.
- **Endurecimiento del servidor BFF**: `helmet`, `cors` restringido a `CLIENT_ORIGIN`, `express-rate-limit` en `/api/*`, validación estricta de `id` y parámetros de consulta, y mensajes de error genéricos sin trazas internas.

## Decisions

1. **Patrón Backend-for-Frontend (BFF) con Express + Vite Proxy**:
   - En desarrollo, `concurrently` lanza `server/index.js` (`:3001`) y `vite` (`:5173`), redirigiendo `/api/*` al proxy.
   - En producción, Express sirve los archivos estáticos de `dist/` y atiende `/api/*` bajo CSP estricta.
2. **Validación en frontera y caché TTL**:
   - `server/rawgClient.js` aplica listas blancas en `ordering`, expresiones regulares en `id`, `genres` y `platforms`, timeout de 10 s con `AbortSignal.timeout` y caché en memoria de 5 minutos (máximo 200 entradas).
3. **Sanitización en cliente con DOMPurify**:
   - `src/utils/sanitize.js` centraliza `sanitizeHtml`, `sanitizeExternalUrl`, `sanitizeImageUrl` y `sanitizeSearchInput` para que ningún componente renderice HTML o URLs sin validar.
