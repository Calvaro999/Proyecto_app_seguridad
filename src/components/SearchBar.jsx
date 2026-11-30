import { sanitizeSearchInput } from '../utils/sanitize';

const ORDERING_OPTIONS = [
  { value: '-added', label: 'Más populares' },
  { value: '-rating', label: 'Mejor valorados' },
  { value: '-metacritic', label: 'Metacritic' },
  { value: '-released', label: 'Más recientes' },
  { value: 'name', label: 'Nombre (A-Z)' },
];

export function SearchBar({
  search,
  onSearchChange,
  genre,
  onGenreChange,
  genres,
  platform,
  onPlatformChange,
  platforms,
  ordering,
  onOrderingChange,
  onReset,
}) {
  const hasFilters = Boolean(search || genre || platform || ordering !== '-added');

  return (
    <form
      className="search-bar"
      role="search"
      onSubmit={(e) => e.preventDefault()}
    >
      <input
        type="search"
        className="input"
        aria-label="Buscar videojuegos"
        placeholder="Buscar videojuegos (ej. Elden Ring, Hollow Knight)..."
        value={search}
        maxLength={100}
        onChange={(e) => onSearchChange(sanitizeSearchInput(e.target.value))}
      />

      <select
        className="select"
        aria-label="Filtrar por género"
        value={genre}
        onChange={(e) => onGenreChange(e.target.value)}
      >
        <option value="">Todos los géneros</option>
        {genres.map((item) => (
          <option key={item.id} value={item.slug}>
            {item.name}
          </option>
        ))}
      </select>

      <select
        className="select"
        aria-label="Filtrar por plataforma"
        value={platform}
        onChange={(e) => onPlatformChange(e.target.value)}
      >
        <option value="">Todas las plataformas</option>
        {platforms.map((item) => (
          <option key={item.id} value={String(item.id)}>
            {item.name}
          </option>
        ))}
      </select>

      <select
        className="select"
        aria-label="Ordenar videojuegos"
        value={ordering}
        onChange={(e) => onOrderingChange(e.target.value)}
      >
        {ORDERING_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        className="btn"
        onClick={onReset}
        disabled={!hasFilters}
      >
        Limpiar
      </button>
    </form>
  );
}
