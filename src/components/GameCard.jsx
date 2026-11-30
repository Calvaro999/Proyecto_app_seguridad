import { Link } from 'react-router-dom';
import { sanitizeImageUrl } from '../utils/sanitize';

function getMetacriticClass(score) {
  if (score >= 75) return 'score-high';
  if (score >= 50) return 'score-mid';
  return 'score-low';
}

export function GameCard({ game }) {
  const safeImage = sanitizeImageUrl(game.background_image);
  const releaseYear = game.released ? game.released.slice(0, 4) : 'N/D';
  const genres = Array.isArray(game.genres) ? game.genres.slice(0, 3) : [];
  const platforms = Array.isArray(game.parent_platforms)
    ? game.parent_platforms
        .map((p) => p.platform?.name)
        .filter(Boolean)
        .slice(0, 4)
    : [];

  return (
    <Link to={`/games/${encodeURIComponent(game.slug || game.id)}`} className="game-card">
      <div className="game-card-media">
        {safeImage ? (
          <img src={safeImage} alt={game.name} loading="lazy" />
        ) : (
          <div className="game-card-placeholder">Sin portada</div>
        )}
        {typeof game.metacritic === 'number' && (
          <span
            className={`metacritic-badge ${getMetacriticClass(game.metacritic)}`}
            title="Puntuación Metacritic"
          >
            {game.metacritic}
          </span>
        )}
      </div>

      <div className="game-card-body">
        <h2 className="game-card-title">{game.name}</h2>

        <div className="game-card-meta">
          <span>Año: {releaseYear}</span>
          <span>⭐ {typeof game.rating === 'number' ? game.rating.toFixed(1) : '0.0'}</span>
        </div>

        {platforms.length > 0 && (
          <div className="platforms-row" aria-label="Plataformas">
            {platforms.map((platform) => (
              <span key={platform} className="platform-pill">
                {platform}
              </span>
            ))}
          </div>
        )}

        {genres.length > 0 && (
          <div className="tags-row">
            {genres.map((g) => (
              <span key={g.id} className="tag">
                {g.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
