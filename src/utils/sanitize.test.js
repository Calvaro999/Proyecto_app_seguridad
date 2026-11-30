import { describe, it, expect } from 'vitest';
import {
  sanitizeExternalUrl,
  sanitizeHtml,
  sanitizeImageUrl,
  sanitizeSearchInput,
} from './sanitize';

describe('sanitizeHtml', () => {
  it('elimina etiquetas script y manejadores de eventos XSS', () => {
    const dirty = '<p>Hola</p><script>alert("xss")</script><img src=x onerror=alert(1) />';
    const clean = sanitizeHtml(dirty);
    expect(clean).toBe('<p>Hola</p>');
    expect(clean).not.toContain('script');
    expect(clean).not.toContain('onerror');
  });

  it('conserva etiquetas seguras y elimina atributos peligrosos', () => {
    const dirty = '<p onclick="evil()">Texto <strong>importante</strong></p>';
    const clean = sanitizeHtml(dirty);
    expect(clean).toBe('<p>Texto <strong>importante</strong></p>');
  });

  it('devuelve cadena vacía para entradas no válidas', () => {
    expect(sanitizeHtml(null)).toBe('');
    expect(sanitizeHtml('   ')).toBe('');
  });
});

describe('sanitizeExternalUrl', () => {
  it('permite URLs http y https válidas', () => {
    expect(sanitizeExternalUrl('https://rawg.io/games/elden-ring')).toBe(
      'https://rawg.io/games/elden-ring'
    );
    expect(sanitizeExternalUrl('http://example.com')).toBe('http://example.com/');
  });

  it('bloquea protocolos peligrosos como javascript: o data:', () => {
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeExternalUrl('not-a-url')).toBeNull();
  });
});

describe('sanitizeImageUrl', () => {
  it('permite únicamente URLs https', () => {
    expect(sanitizeImageUrl('https://media.rawg.io/media/games/test.jpg')).toBe(
      'https://media.rawg.io/media/games/test.jpg'
    );
    expect(sanitizeImageUrl('http://media.rawg.io/test.jpg')).toBeNull();
    expect(sanitizeImageUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('sanitizeSearchInput', () => {
  it('elimina caracteres de control y limita a 100 caracteres', () => {
    const input = 'Elden\u0000 Ring' + 'a'.repeat(120);
    const result = sanitizeSearchInput(input);
    expect(result.length).toBe(100);
    expect(result).not.toContain('\u0000');
  });
});
