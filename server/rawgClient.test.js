import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchFromRawg, sanitizeGamesQuery, validateGameId } from './rawgClient.js';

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

describe('fetchFromRawg', () => {
  const originalKey = process.env.RAWG_API_KEY;

  beforeEach(() => {
    process.env.RAWG_API_KEY = 'fake-test-key-123';
  });

  afterEach(() => {
    process.env.RAWG_API_KEY = originalKey;
    vi.restoreAllMocks();
  });

  it('maneja error HTTP 401 (API Key inválida) sin exponer la clave', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 401 })
    );

    await expect(fetchFromRawg('/games')).rejects.toMatchObject({
      status: 401,
      message: 'API Key de RAWG inválida o no autorizada.',
    });
  });

  it('maneja error HTTP 429 (límite de peticiones)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 429 })
    );

    await expect(fetchFromRawg('/games', new URLSearchParams({ page: '2' }))).rejects.toMatchObject({
      status: 429,
      message: 'Límite de peticiones de la API de RAWG alcanzado. Inténtalo más tarde.',
    });
  });
});
