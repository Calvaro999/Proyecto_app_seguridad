# Tasks: RAWG Games Explorer

## 1. Configuración de repositorio y entorno
- [x] 1.1 Configurar `.gitignore` excluyendo `.env`, `node_modules/`, `dist/` y logs.
- [x] 1.2 Crear `.env.example` documentando `RAWG_API_KEY`, `PORT` y `CLIENT_ORIGIN`.
- [x] 1.3 Configurar `package.json`, `vite.config.js` (proxy `/api` y Vitest) y `eslint.config.js`.

## 2. Proxy seguro BFF para la API de RAWG
- [x] 2.1 Implementar `server/rawgClient.js` con validación de `id`, sanitización de query params, timeout y caché TTL.
- [x] 2.2 Implementar `server/index.js` con `helmet`, `cors`, `express-rate-limit` y endpoints `/api/health`, `/api/games`, `/api/genres`, `/api/games/:id` y `/api/games/:id/screenshots`.

## 3. Sanitización del DOM y capa de servicios
- [x] 3.1 Implementar `src/utils/sanitize.js` (`sanitizeHtml` con DOMPurify, `sanitizeExternalUrl`, `sanitizeImageUrl`, `sanitizeSearchInput`).
- [x] 3.2 Implementar `src/services/gamesApi.js` y `src/hooks/useDebounce.js`.

## 4. Interfaz React y vistas
- [x] 4.1 Implementar estilos en `src/index.css` y componentes `Navbar`, `SearchBar`, `GameCard` y `SkeletonGrid`.
- [x] 4.2 Implementar `HomePage` (populares, buscador, filtros, paginación) y `GameDetailPage` (descripción sanitizada, ficha técnica y capturas).
- [x] 4.3 Configurar rutas en `src/App.jsx` y punto de entrada `src/main.jsx`.

## Bloque Obligatorio de Seguridad
- [x] S.1 Verificar que `RAWG_API_KEY` solo se lee en `server/` y que `.env` está en `.gitignore`.
- [x] S.2 Verificar sanitización HTML con `DOMPurify` (`ALLOWED_ATTR: []`) y validación de protocolos en URLs (`https:` / `http:`).
- [x] S.3 Verificar `helmet`, `cors`, `express-rate-limit` y validación de `id`/query params en el proxy BFF.

## 5. Pruebas, calidad y documentación
- [x] 5.1 Añadir tests unitarios y de componentes (`server/rawgClient.test.js`, `src/utils/sanitize.test.js`, `src/components/GameCard.test.jsx`).
- [x] 5.2 Documentar arquitectura, medidas de seguridad y puesta en marcha en `README.md`.
- [x] 5.3 Verificar `npm test`, `npm run lint` y `npm run build`.
