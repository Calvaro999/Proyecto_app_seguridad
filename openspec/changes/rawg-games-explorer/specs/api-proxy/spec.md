# API Proxy Specification

## Bloque Obligatorio de Seguridad

- La `RAWG_API_KEY` nunca se incluye en el código del cliente ni en respuestas de error.
- Todos los parámetros de entrada (`id`, `page`, `page_size`, `ordering`, `genres`, `platforms`) se validan antes de consultar RAWG.
- El proxy aplica `helmet`, `cors` restringido y `express-rate-limit`.

## ADDED Requirements

### Requirement: Server-side API Key Protection
El sistema SHALL almacenar y utilizar `RAWG_API_KEY` exclusivamente en el servidor proxy Express (`server/`), sin exponerla nunca en el código fuente del cliente React ni en variables `VITE_*` ni en respuestas de error HTTP.

#### Scenario: Petición del cliente al catálogo de juegos
- **WHEN** el cliente React solicita `GET /api/games`
- **THEN** el proxy añade `key=RAWG_API_KEY` en la petición saliente hacia `https://api.rawg.io/api/games` y devuelve el JSON al cliente sin incluir la clave en cabeceras ni cuerpo.

#### Scenario: Clave no configurada en el servidor
- **WHEN** `RAWG_API_KEY` no está definida o mantiene el valor de plantilla en `.env`
- **THEN** el proxy responde con estado `503` y un mensaje genérico sin filtrar variables de entorno ni trazas internas.

### Requirement: Query and Parameter Validation
El proxy SHALL validar y normalizar los parámetros de consulta (`page`, `page_size`, `search`, `ordering`, `genres`, `platforms`) y el identificador de juego (`id`) antes de construir la URL hacia RAWG.

#### Scenario: Intento de path traversal en el identificador
- **WHEN** un cliente solicita `GET /api/games/..%2Fusers` o incluye caracteres fuera de `[a-zA-Z0-9-]`
- **THEN** `validateGameId` rechaza la petición con estado `400`.

### Requirement: Security Headers and Rate Limiting
El proxy SHALL aplicar cabeceras de seguridad mediante `helmet`, restringir CORS al origen configurado y limitar la tasa de peticiones por IP en `/api/*` mediante `express-rate-limit`.

#### Scenario: Exceso de peticiones
- **WHEN** un cliente supera el límite de 120 peticiones en 15 minutos
- **THEN** el servidor responde con estado `429` y mensaje en formato JSON.
