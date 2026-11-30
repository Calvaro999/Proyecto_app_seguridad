const RAWG_BASE_URL = 'https://api.rawg.io/api';
const REQUEST_TIMEOUT_MS = 10000;
const CACHE_TTL_MS = 5 * 60 * 1000;

const ALLOWED_ORDERINGS = new Set([
  '-added',
  '-rating',
  '-metacritic',
  '-released',
  'name',
]);

const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  if (cache.size > 200) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

export function validateGameId(id) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,120}$/.test(id)) {
    const err = new Error('Identificador de videojuego no válido.');
    err.status = 400;
    throw err;
  }
  return id;
}

export function sanitizeGamesQuery(query = {}) {
  const params = new URLSearchParams();

  const page = Number.parseInt(query.page, 10);
  params.set('page', Number.isInteger(page) && page >= 1 && page <= 1000 ? String(page) : '1');

  const pageSize = Number.parseInt(query.page_size, 10);
  params.set(
    'page_size',
    Number.isInteger(pageSize) && pageSize >= 1 && pageSize <= 40 ? String(pageSize) : '20'
  );

  if (typeof query.search === 'string') {
    const trimmed = query.search.trim().slice(0, 100);
    if (trimmed.length > 0) {
      params.set('search', trimmed);
    }
  }

  if (typeof query.ordering === 'string' && ALLOWED_ORDERINGS.has(query.ordering)) {
    params.set('ordering', query.ordering);
  } else if (!params.has('search')) {
    params.set('ordering', '-added');
  }

  if (typeof query.genres === 'string' && /^[a-zA-Z0-9,-]{1,100}$/.test(query.genres)) {
    params.set('genres', query.genres);
  }

  if (typeof query.platforms === 'string' && /^[0-9,]{1,50}$/.test(query.platforms)) {
    params.set('platforms', query.platforms);
  }

  return params;
}

const RAWG_ERROR_MAP = {
  401: { status: 401, message: 'API Key de RAWG inválida o no autorizada.' },
  404: { status: 404, message: 'Recurso no encontrado en RAWG.' },
  429: { status: 429, message: 'Límite de peticiones de la API de RAWG alcanzado. Inténtalo más tarde.' },
};

export async function fetchFromRawg(endpoint, searchParams = new URLSearchParams()) {
  const apiKey = process.env.RAWG_API_KEY;
  if (!apiKey || apiKey === 'tu_api_key_de_rawg_aqui') {
    const err = new Error('RAWG_API_KEY no está configurada en el servidor.');
    err.status = 503;
    throw err;
  }

  const publicKey = `${endpoint}?${searchParams.toString()}`;
  const cached = getCached(publicKey);
  if (cached) {
    return cached;
  }

  const upstreamParams = new URLSearchParams(searchParams);
  upstreamParams.set('key', apiKey);

  const url = `${RAWG_BASE_URL}${endpoint}?${upstreamParams.toString()}`;
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'RAWG-Games-Explorer/1.0',
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const mapped = RAWG_ERROR_MAP[response.status];
    const err = new Error(
      mapped ? mapped.message : 'Error al consultar la API externa de RAWG.'
    );
    err.status = mapped ? mapped.status : 502;
    throw err;
  }

  const data = await response.json();
  setCached(publicKey, data);
  return data;
}
