# DOM Sanitization Specification

## Bloque Obligatorio de Seguridad

- Ningún HTML proveniente de la API se inyecta en el DOM sin pasar por `DOMPurify` con lista blanca estricta y `ALLOWED_ATTR: []`.
- Ninguna URL externa o de imagen se renderiza sin validar protocolo (`https:` / `http:`), bloqueando `javascript:` y `data:`.

## ADDED Requirements

### Requirement: HTML Description Sanitization
El sistema SHALL sanitizar cualquier fragmento HTML recibido de la API de RAWG (`game.description`) mediante `DOMPurify` antes de insertarlo en el DOM, permitiendo únicamente etiquetas de formato seguras (`p`, `br`, `strong`, `em`, `b`, `i`, `ul`, `ol`, `li`, `h3`, `h4`, `blockquote`) y ningún atributo (`ALLOWED_ATTR: []`).

#### Scenario: Descripción con carga XSS
- **WHEN** la API devuelve `<p>Hola</p><script>alert("xss")</script><img src=x onerror=alert(1) />`
- **THEN** `sanitizeHtml` devuelve `<p>Hola</p>` eliminando scripts y manejadores de eventos.

### Requirement: URL Protocol Validation
El sistema SHALL validar las URLs externas (`website`) mediante `sanitizeExternalUrl` permitiendo únicamente `https:` y `http:`, y validar las URLs de imágenes (`background_image`, capturas) mediante `sanitizeImageUrl` permitiendo únicamente `https:`.

#### Scenario: URL con protocolo javascript:
- **WHEN** un campo de URL contiene `javascript:alert(1)` o `data:text/html,...`
- **THEN** la función de sanitización devuelve `null` y el componente omite el enlace o muestra el marcador de posición seguro.
