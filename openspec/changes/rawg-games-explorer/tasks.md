# Tasks: RAWG Games Explorer

## Bloque Obligatorio de Seguridad

- **Gestión de secretos (`.env` y `.gitignore`)**: La `API_KEY` de RAWG nunca puede escribirse "a fuego" (*hardcoded*) en el código fuente ni subirse a GitHub. Debe leerse desde variables de entorno (`.env`) y el archivo `.env` debe estar bloqueado en `.gitignore`. Se incluirá un archivo `.env.example` vacío como plantilla.
- **Prevención de XSS (Inyección de HTML)**: Al pintar descripciones o nombres que vienen de una API externa en el DOM, está prohibido usar `innerHTML` sin sanitizar; se debe usar `textContent` o el renderizado seguro de componentes.
- **Seguridad de arquitectura (Frontend puro vs. Backend/Proxy)**: Analizar qué ocurre si una aplicación solo Frontend (HTML/JS o React estático) hace peticiones directas a RAWG: aunque uses `.env` en local, al compilar el frontend para el navegador la API Key viaja en la petición de red y cualquiera puede verla en las DevTools (`F12`). El `design.md` debe dejar documentado si asumes este límite o si creas una pequeña función serverless / proxy backend para ocultarla.

## 1. Configuración de repositorio y entorno
- [x] 1.1 Configurar `.gitignore` excluyendo `.env`, `node_modules/`, `dist/` y logs.
- [x] 1.2 Crear `.env.example` vacío como plantilla documentando `RAWG_API_KEY`, `PORT` y `CLIENT_ORIGIN`.
- [x] 1.3 Configurar `package.json`, `vite.config.js` (proxy `/api` y Vitest) y `eslint.config.js`.

## 2. Proxy seguro BFF para la API de RAWG
- [x] 2.1 Implementar `server/rawgClient.js` con lectura exclusiva de `RAWG_API_KEY` en servidor, validación de `id`, sanitización de query params, timeout y caché TTL.
- [x] 2.2 Implementar `server/index.js` con `helmet`, `cors`, `express-rate-limit` y endpoints `/api/health`, `/api/games`, `/api/genres`, `/api/games/:id` y `/api/games/:id/screenshots`.

## 3. Sanitización del DOM y capa de servicios
- [x] 3.1 Implementar `src/utils/sanitize.js` (`sanitizeHtml` con DOMPurify, `sanitizeExternalUrl`, `sanitizeImageUrl`, `sanitizeSearchInput`).
- [x] 3.2 Implementar `src/services/gamesApi.js` y `src/hooks/useDebounce.js`.

## 4. Interfaz React y vistas
- [x] 4.1 Implementar estilos en `src/index.css` y componentes `Navbar`, `SearchBar`, `GameCard` y `SkeletonGrid`.
- [x] 4.2 Implementar `HomePage` (populares, buscador, filtros, paginación) y `GameDetailPage` (descripción sanitizada, ficha técnica y capturas).
- [x] 4.3 Configurar rutas en `src/App.jsx` y punto de entrada `src/main.jsx`.

## 5. Verificación, pruebas y documentación
- [x] 5.1 Añadir tests unitarios y de componentes (`server/rawgClient.test.js`, `src/utils/sanitize.test.js`, `src/components/GameCard.test.jsx`).
- [x] 5.2 Documentar arquitectura, medidas de seguridad y puesta en marcha en `README.md`.
- [x] 5.3 Verificar `npm test`, `npm run lint` y `npm run build`.
