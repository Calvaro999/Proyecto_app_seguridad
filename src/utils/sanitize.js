import DOMPurify from 'dompurify';

const SAFE_HTML_CONFIG = {
  ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'b', 'i', 'ul', 'ol', 'li', 'h3', 'h4', 'blockquote'],
  ALLOWED_ATTR: [],
  KEEP_CONTENT: true,
};

/**
 * Sanitiza HTML proveniente de la API externa (por ejemplo, descripciones de juegos)
 * eliminando scripts, manejadores de eventos y etiquetas/atributos peligrosos.
 */
export function sanitizeHtml(dirtyHtml) {
  if (typeof dirtyHtml !== 'string' || dirtyHtml.trim() === '') {
    return '';
  }
  return DOMPurify.sanitize(dirtyHtml, SAFE_HTML_CONFIG);
}

/**
 * Valida que una URL externa utilice únicamente protocolo http: o https:.
 * Previene inyecciones javascript:, data: o vbscript: en atributos href.
 */
export function sanitizeExternalUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    return null;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Valida URLs de imágenes asegurando protocolo HTTPS.
 */
export function sanitizeImageUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    return null;
  }
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Normaliza y limita el texto de búsqueda antes de enviarlo al servidor proxy.
 */
export function sanitizeSearchInput(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return Array.from(value)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('')
    .slice(0, 100);
}
