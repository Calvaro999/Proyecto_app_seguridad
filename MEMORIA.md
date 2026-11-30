# Memoria Final y Evaluación de Despliegue — RAWG Explorer

## 1. Tabla Comparativa de Plataformas de Despliegue

| Plataforma | Tipo de alojamiento ideal | ¿Soporta Backend / Serverless para ocultar API Keys? | Plan gratuito (Free Tier) | Cuándo elegirla |
| :--- | :--- | :--- | :--- | :--- |
| **GitHub Pages** | Solo sitios estáticos (HTML/CSS/JS o React compilado). | **No.** Todo el código es público en el navegador. | Sí, gratuito para repositorios públicos. | Cuando la web es 100% estática y no consume APIs con claves privadas ni requiere lógica de servidor. |
| **Vercel** | Frontend moderno (React, Vite, Next.js) + Serverless Functions. | **Sí.** Permite crear `/api/...` y guardar variables de entorno en la nube. | Sí, plan gratuito para proyectos personales/educativos. | Cuando se busca despliegue instantáneo de SPAs/Next.js y endpoints puntuales como funciones serverless sin servidor persistente. |
| **Railway** | Backend completo (Node.js, Python, bases de datos) y contenedores. | **Sí.** Ejecuta servidores completos 24/7 con variables de entorno seguras. | Crédito gratuito limitado (trial / hobby). | Cuando se necesita un backend 24/7 sin reposo por inactividad o bases de datos gestionadas y se dispone de crédito/plan hobby. |
| **Netlify** | Sitios estáticos + Netlify Functions (similar a Vercel). | **Sí.** Variables de entorno y funciones serverless. | Sí, plan gratuito. | Cuando se despliega un frontend estático (Vite/React) con formularios o funciones serverless ligeras en `/netlify/functions`. |
| **Render** | Webs estáticas, backends (Node/Python) y bases de datos. | **Sí.** Soporta servidores backend reales gratuitos (con reposo tras inactividad). | Sí, plan gratuito para estáticos y servicios web. | **Cuando el proyecto incluye un servidor backend real (como Express BFF en `server/index.js`) que sirve tanto `/api/*` como el frontend compilado en un único servicio gratuito.** |

---

## 2. Pasos para el Despliegue en Producción (Render)

1. **Elección justificada**: Se elige **Render** porque nuestra arquitectura implementa un **servidor backend real en Node.js/Express** (`server/index.js`) que protege `RAWG_API_KEY` y sirve el bundle de React (`dist/`). Render permite desplegarlo directamente mediante `npm run build` y `npm start` usando el archivo `render.yaml` incluido en el repositorio, sin necesidad de reescribir el servidor Express en funciones serverless.
2. **Configuración de Variables de Entorno en la nube**: En el panel de Render (*Environment* → *Environment Variables*), añadir `RAWG_API_KEY` con la clave real y `NODE_ENV=production` (sin subir nunca `.env` a GitHub).
3. **Despliegue continuo (CI/CD)**: Conectar el repositorio `Calvaro999/Proyecto_app_seguridad` en Render seleccionando la rama `main` (*Auto-Deploy: Yes*), de modo que cada `push` o `merge` a `main` reconstruya y publique la aplicación automáticamente.
4. **Verificación en producción**: Abrir la URL pública generada, comprobar la carga de videojuegos y abrir DevTools (`F12` → *Network*) para verificar que las peticiones del navegador van únicamente a `/api/games` en nuestro propio dominio y **no** contienen `key=` ni se dirigen a `api.rawg.io`.

---

## 3. Informe Breve de Decisión

### ¿Qué plataforma elegiste y por qué descartaste las otras?
Se eligió **Render** porque ejecuta de forma nativa nuestro servidor Express BFF (`server/index.js`) junto con el frontend compilado en `dist/` dentro de su plan gratuito (*Web Service*).
- Se descartó **GitHub Pages** porque solo sirve archivos estáticos y expondría `RAWG_API_KEY` en el navegador.
- Se descartaron **Vercel** y **Netlify** porque están orientados a funciones serverless (`/api/*.js` individuales) y requerirían adaptar nuestro servidor Express con `helmet`, `express-rate-limit` y caché en memoria.
- Se descartó **Railway** porque su nivel gratuito está limitado a crédito temporal (*trial*), mientras que Render mantiene un *Free Tier* continuo para servicios web.

### ¿Cómo protegiste la `API_KEY` de RAWG en tu repositorio y qué ocurre con ella en producción al inspeccionar el navegador con F12?
- En el repositorio, `RAWG_API_KEY` nunca se escribe en código fuente ni usa el prefijo `VITE_`; se lee exclusivamente desde `process.env.RAWG_API_KEY` en `server/rawgClient.js`, `.env` está bloqueado en `.gitignore` y `.env.example` solo contiene una plantilla vacía.
- En producción, al inspeccionar la pestaña **Network (F12)** del navegador, el cliente solo realiza peticiones `GET /api/games`, `GET /api/genres`, `GET /api/platforms` y `GET /api/games/:id` contra nuestro propio servidor. La petición saliente hacia `https://api.rawg.io/api/...?key=...` ocurre únicamente servidor-a-servidor, por lo que **la `RAWG_API_KEY` jamás viaja al navegador ni es visible en F12**.

### ¿Qué vulnerabilidad o fallo de seguridad evitaste gracias a incluir la seguridad dentro de los artefactos de OpenSpec antes de programar?
1. **Exposición de credenciales (Secret Leakage)**: al analizar en `design.md` y `tasks.md` el riesgo de un frontend puro frente a un proxy BFF, se evitó incrustar la API Key en el bundle de Vite.
2. **Cross-Site Scripting (XSS) y URLs maliciosas**: al exigir en `specs/dom-sanitization/spec.md` la prohibición de `innerHTML` sin sanitizar, se implementó `DOMPurify` con lista blanca estricta (`ALLOWED_ATTR: []`) para `game.description` y validación de protocolos (`https:`/`http:`) bloqueando enlaces `javascript:` o `data:`.
3. **Abuso de API y Path Traversal**: se incorporó validación de `id` (`^[a-zA-Z0-9-]{1,120}$`), lista blanca de `ordering`, `helmet`, `cors` restringido y `express-rate-limit`.
