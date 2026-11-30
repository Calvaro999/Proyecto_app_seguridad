import { useEffect, useState } from 'react';
import { fetchGames, fetchGenres, fetchPlatforms } from '../services/gamesApi';
import { useDebounce } from '../hooks/useDebounce';
import { SearchBar } from '../components/SearchBar';
import { GameCard } from '../components/GameCard';
import { SkeletonGrid } from '../components/SkeletonGrid';

export function HomePage() {
  const [games, setGames] = useState([]);
  const [genres, setGenres] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [platform, setPlatform] = useState('');
  const [ordering, setOrdering] = useState('-added');
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetchGenres({ signal: controller.signal }).catch(() => ({ results: [] })),
      fetchPlatforms({ signal: controller.signal }).catch(() => ({ results: [] })),
    ]).then(([genresData, platformsData]) => {
      if (Array.isArray(genresData.results)) {
        setGenres(genresData.results);
      }
      if (Array.isArray(platformsData.results)) {
        setPlatforms(platformsData.results);
      }
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetchGames(
      {
        page,
        pageSize: 20,
        search: debouncedSearch,
        ordering,
        genres: genre,
        platforms: platform,
      },
      { signal: controller.signal }
    )
      .then((data) => {
        setGames(Array.isArray(data.results) ? data.results : []);
        setHasNext(Boolean(data.next));
        setHasPrev(Boolean(data.previous));
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'No se pudieron cargar los videojuegos.');
        setGames([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [page, debouncedSearch, ordering, genre, platform]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleGenreChange = (value) => {
    setGenre(value);
    setPage(1);
  };

  const handlePlatformChange = (value) => {
    setPlatform(value);
    setPage(1);
  };

  const handleOrderingChange = (value) => {
    setOrdering(value);
    setPage(1);
  };

  const handleReset = () => {
    setSearch('');
    setGenre('');
    setPlatform('');
    setOrdering('-added');
    setPage(1);
  };

  return (
    <main className="container">
      <section className="page-header">
        <h1>Videojuegos Populares</h1>
        <p>
          Explora el catálogo de RAWG con proxy seguro para la API Key y sanitización estricta del DOM.
        </p>
      </section>

      <SearchBar
        search={search}
        onSearchChange={handleSearchChange}
        genre={genre}
        onGenreChange={handleGenreChange}
        genres={genres}
        platform={platform}
        onPlatformChange={handlePlatformChange}
        platforms={platforms}
        ordering={ordering}
        onOrderingChange={handleOrderingChange}
        onReset={handleReset}
      />

      {loading && <SkeletonGrid count={8} />}

      {!loading && error && (
        <div className="status-box error" role="alert">
          <strong>Error al cargar el catálogo:</strong> {error}
          {error.includes('RAWG_API_KEY') && (
            <p style={{ marginTop: '0.6rem', color: 'var(--text-muted)' }}>
              Crea un archivo <code>.env</code> a partir de <code>.env.example</code> y añade tu clave en{' '}
              <code>RAWG_API_KEY</code>.
            </p>
          )}
        </div>
      )}

      {!loading && !error && games.length === 0 && (
        <div className="status-box">
          <p>No se encontraron videojuegos para los filtros seleccionados.</p>
          <button type="button" className="btn btn-primary" onClick={handleReset}>
            Restablecer búsqueda
          </button>
        </div>
      )}

      {!loading && !error && games.length > 0 && (
        <>
          <section className="games-grid" aria-label="Listado de videojuegos">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </section>

          <nav className="pagination" aria-label="Paginación">
            <button
              type="button"
              className="btn"
              disabled={!hasPrev || page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              ← Anterior
            </button>
            <span className="pagination-info">Página {page}</span>
            <button
              type="button"
              className="btn"
              disabled={!hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Siguiente →
            </button>
          </nav>
        </>
      )}
    </main>
  );
}
