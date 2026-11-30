import { describe, it, expect } from 'vitest';
import { sanitizeGamesQuery, validateGameId } from './rawgClient.js';

describe('validateGameId', () => {
  it('acepta slugs e IDs numéricos válidos', () => {
    expect(validateGameId('elden-ring')).toBe('elden-ring');
    expect(validateGameId('3498')).toBe('3498');
  });

  it('rechaza intentos de path traversal o caracteres inválidos', () => {
    expect(() => validateGameId('../users')).toThrow();
    expect(() => validateGameId('elden-ring?key=123')).toThrow();
    expect(() => validateGameId('')).toThrow();
  });
});

describe('sanitizeGamesQuery', () => {
  it('normaliza parámetros fuera de rango y aplica valores por defecto seguros', () => {
    const params = sanitizeGamesQuery({
      page: '-5',
      page_size: '999',
      ordering: 'malicious_sql',
      genres: 'action;DROP TABLE',
      platforms: 'abc',
    });

    expect(params.get('page')).toBe('1');
    expect(params.get('page_size')).toBe('20');
    expect(params.get('ordering')).toBe('-added');
    expect(params.has('genres')).toBe(false);
    expect(params.has('platforms')).toBe(false);
  });

  it('acepta filtros válidos', () => {
    const params = sanitizeGamesQuery({
      page: '2',
      page_size: '12',
      search: 'zelda',
      ordering: '-metacritic',
      genres: 'action,rpg',
    });

    expect(params.get('page')).toBe('2');
    expect(params.get('page_size')).toBe('12');
    expect(params.get('search')).toBe('zelda');
    expect(params.get('ordering')).toBe('-metacritic');
    expect(params.get('genres')).toBe('action,rpg');
  });
});
