# RAWG Explorer — Catálogo Seguro de Videojuegos

Aplicación web en **JavaScript / React** que consume la API de [RAWG](https://rawg.io/apidocs) para mostrar videojuegos populares, buscador con filtros por género/ordenación y ficha de detalle completa, diseñada con foco en **seguridad de credenciales**, **sanitización del DOM** y **buenas prácticas de repositorio**.

## Arquitectura y Seguridad

1. **Protección de la API Key (Backend-for-Frontend / Proxy)**
   - La clave `RAWG_API_KEY` **nunca** se expone en el cliente React ni usa prefijos `VITE_`.
   - El servidor Express (`server/index.js`) lee la clave desde `.env` en el servidor y actúa como proxy en `/api/*`.
   - Incluye cabeceras de seguridad con `helmet`, `cors` restringido al origen permitido, `express-rate-limit`, validación estricta de parámetros/IDs (`server/rawgClient.js`) y caché en memoria con TTL.

2. **Sanitización de datos en el DOM**
   - Las descripciones HTML devueltas por RAWG se sanean con **DOMPurify** (`src/utils/sanitize.js`) mediante una lista blanca estricta de etiquetas (`ALLOWED_TAGS`) y sin atributos permitidos (`ALLOWED_ATTR: []`).
   - Las URLs externas (`website`) e imágenes (`background_image`, capturas) se validan para aceptar únicamente protocolos `https:` / `http:`, bloqueando inyecciones `javascript:` o `data:`.

3. **Buenas prácticas de repositorio**
   - `.gitignore` excluye `.env`, `node_modules/`, `dist/` y artefactos locales.
   - `.env.example` documenta las variables requeridas sin secretos reales.
   - Linting con **ESLint** y tests automatizados con **Vitest** + **Testing Library**.

## Requisitos e Instalación

1. Clona el repositorio e instala las dependencias:

```bash
npm install
```

2. Crea tu archivo `.env` a partir de `.env.example` y añade tu clave gratuita de RAWG:

```bash
cp .env.example .env
```

```env
RAWG_API_KEY=tu_api_key_real_de_rawg
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
```

3. Inicia el entorno de desarrollo (servidor proxy + cliente Vite):

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

## Scripts Disponibles

- `npm run dev`: Ejecuta el proxy BFF (`:3001`) y Vite (`:5173`) en paralelo.
- `npm run build`: Genera el bundle de producción en `dist/`.
- `npm start`: Sirve el proxy y los estáticos compilados en modo producción.
- `npm run lint`: Ejecuta ESLint sobre cliente y servidor.
- `npm test`: Ejecuta la suite de tests unitarios y de componentes con Vitest.

## Estructura del Proyecto

```text
├── server/
│   ├── index.js            # Servidor Express BFF con Helmet, CORS y Rate Limit
│   ├── rawgClient.js       # Cliente RAWG con validación de parámetros y caché
│   └── rawgClient.test.js  # Tests unitarios de validación
├── src/
│   ├── components/         # Navbar, SearchBar, GameCard, SkeletonGrid
│   ├── hooks/              # useDebounce
│   ├── pages/              # HomePage (catálogo/buscador) y GameDetailPage
│   ├── services/           # Cliente HTTP hacia /api/*
│   ├── utils/              # Sanitización DOMPurify y validación de URLs
│   ├── App.jsx             # Enrutado principal
│   └── main.jsx            # Punto de entrada
├── .env.example            # Plantilla de variables de entorno
├── .gitignore
└── vite.config.js
```
