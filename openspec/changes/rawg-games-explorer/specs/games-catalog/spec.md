# Games Catalog Specification

## Bloque Obligatorio de Seguridad

- Las entradas de búsqueda del usuario se normalizan y limitan con `sanitizeSearchInput` antes de enviarse al proxy.
- Los enlaces externos en la ficha de detalle se validan con `sanitizeExternalUrl` y usan `rel="noopener noreferrer"`.

## ADDED Requirements

### Requirement: Popular Games Listing and Pagination
La aplicación SHALL mostrar una cuadrícula de videojuegos populares obtenidos desde `/api/games`, incluyendo portada, título, año de lanzamiento, valoración, puntuación Metacritic, géneros y controles de paginación.

#### Scenario: Carga inicial del catálogo
- **WHEN** el usuario accede a `/`
- **THEN** se muestran esqueletos de carga mientras se obtienen los juegos ordenados por `-added` y posteriormente se renderizan las tarjetas de juego.

### Requirement: Debounced Search and Filters
La aplicación SHALL proporcionar un buscador con *debounce* (350 ms), filtro por género (`/api/genres`) y selector de ordenación, además de un botón para restablecer filtros.

#### Scenario: Búsqueda de un título
- **WHEN** el usuario escribe un término en el campo de búsqueda
- **THEN** la entrada se normaliza con `sanitizeSearchInput`, se reinicia a la página 1 y se consultan los resultados filtrados tras el retardo de *debounce*.

### Requirement: Game Detail View
La aplicación SHALL ofrecer una vista `/games/:id` que muestre la información detallada del videojuego, descripción sanitizada, ficha técnica (géneros, plataformas, desarrolladores, distribuidores), enlace oficial seguro y galería de capturas.

#### Scenario: Navegación a ficha de detalle
- **WHEN** el usuario hace clic en una tarjeta de videojuego
- **THEN** navega a `/games/<slug-o-id>` donde se cargan en paralelo el detalle y las capturas desde el proxy BFF.
