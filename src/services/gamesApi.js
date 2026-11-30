const API_BASE = '/api';

async function requestJson(path, { signal } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || 'Error al comunicarse con el servidor.');
    error.status = response.status;
    throw error;
  }
  return payload;
}

export function fetchHealth(options) {
  return requestJson('/health', options);
}

export function fetchGames(
  { page = 1, pageSize = 20, search = '', ordering = '-added', genres = '', platforms = '' } = {},
  options
) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('page_size', String(pageSize));
  if (search.trim()) params.set('search', search.trim());
  if (ordering) params.set('ordering', ordering);
  if (genres) params.set('genres', genres);
  if (platforms) params.set('platforms', platforms);

  return requestJson(`/games?${params.toString()}`, options);
}

export function fetchGenres(options) {
  return requestJson('/genres', options);
}

export function fetchPlatforms(options) {
  return requestJson('/platforms', options);
}

export function fetchGameDetail(id, options) {
  return requestJson(`/games/${encodeURIComponent(id)}`, options);
}

export function fetchGameScreenshots(id, options) {
  return requestJson(`/games/${encodeURIComponent(id)}/screenshots`, options);
}
