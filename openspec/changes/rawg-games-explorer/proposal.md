# Proposal: RAWG Games Explorer

## Why

Se necesita una aplicación web en JavaScript/React que consuma la API pública de videojuegos RAWG para mostrar títulos populares, ofrecer un buscador con filtros y visualizar fichas de detalle, garantizando que la API Key nunca quede expuesta en el navegador y que todo contenido HTML o URL externa proveniente de la API sea sanitizado antes de renderizarse en el DOM.

## What Changes

- **Proxy Backend-for-Frontend (BFF) en Express (`server/`)**: expone endpoints `/api/health`, `/api/games`, `/api/genres`, `/api/games/:id` y `/api/games/:id/screenshots` leyendo `RAWG_API_KEY` desde variables de entorno del servidor, con `helmet`, `cors`, `express-rate-limit`, validación de parámetros y caché en memoria.
- **Sanitización de datos en el DOM (`src/utils/sanitize.js`)**: sanitización estricta de HTML con `DOMPurify` (lista blanca de etiquetas, cero atributos) y validación de protocolos en URLs externas e imágenes (`https:` / `http:`).
- **Interfaz React (`src/`)**: catálogo de videojuegos populares, buscador con *debounce*, filtros por género y ordenación, paginación y ficha de detalle con galería de capturas.
- **Higiene de repositorio y pruebas**: `.gitignore`, `.env.example`, ESLint, Vitest + Testing Library y documentación en `README.md`.

## Impact

- Código nuevo en `server/`, `src/`, `package.json`, `vite.config.js`, `eslint.config.js`, `.env.example`, `.gitignore` y `README.md`.
- Sin impacto en sistemas externos ni cambios incompatibles en especificaciones previas (proyecto inicial).
