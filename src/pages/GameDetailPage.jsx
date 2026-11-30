import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchGameDetail, fetchGameScreenshots } from '../services/gamesApi';
import {
  sanitizeExternalUrl,
  sanitizeHtml,
  sanitizeImageUrl,
} from '../utils/sanitize';

export function GameDetailPage() {
  const { id } = useParams();
  const [game, setGame] = useState(null);
  const [screenshots, setScreenshots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    Promise.all([
      fetchGameDetail(id, { signal: controller.signal }),
      fetchGameScreenshots(id, { signal: controller.signal }).catch(() => ({ results: [] })),
    ])
      .then(([detailData, shotsData]) => {
        setGame(detailData);
        setScreenshots(Array.isArray(shotsData.results) ? shotsData.results : []);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message || 'No se pudo cargar la ficha del videojuego.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <main className="container detail-page">
        <Link to="/" className="btn">
          ← Volver al catálogo
        </Link>
        <div className="skeleton" style={{ height: 340, borderRadius: 12, marginTop: '1.25rem' }} />
      </main>
    );
  }

  if (error || !game) {
    return (
      <main className="container detail-page">
        <Link to="/" className="btn">
          ← Volver al catálogo
        </Link>
        <div className="status-box error" role="alert">
          <strong>Error:</strong> {error || 'Videojuego no encontrado.'}
        </div>
      </main>
    );
  }

  const heroImage = sanitizeImageUrl(game.background_image);
  const cleanDescription = sanitizeHtml(game.description);
  const safeWebsite = sanitizeExternalUrl(game.website);
  const platforms = Array.isArray(game.platforms)
    ? game.platforms.map((p) => p.platform?.name).filter(Boolean)
    : [];
  const genres = Array.isArray(game.genres) ? game.genres.map((g) => g.name) : [];
  const developers = Array.isArray(game.developers) ? game.developers.map((d) => d.name) : [];
  const publishers = Array.isArray(game.publishers) ? game.publishers.map((p) => p.name) : [];

  return (
    <main className="container detail-page">
      <Link to="/" className="btn">
        ← Volver al catálogo
      </Link>

      <article>
        <header className="detail-hero">
          {heroImage && (
            <img className="detail-hero-img" src={heroImage} alt={game.name} />
          )}
          <div className="detail-hero-overlay">
            <h1>{game.name}</h1>
            <div className="detail-stats">
              <span>📅 Lanzamiento: {game.released || 'N/D'}</span>
              <span>⭐ Valoración: {typeof game.rating === 'number' ? `${game.rating.toFixed(1)} / 5` : 'N/D'}</span>
              {typeof game.metacritic === 'number' && (
                <span>🏆 Metacritic: {game.metacritic}</span>
              )}
              {typeof game.playtime === 'number' && game.playtime > 0 && (
                <span>⏱️ Duración media: {game.playtime} h</span>
              )}
            </div>
          </div>
        </header>

        <div className="detail-layout">
          <section className="panel">
            <h2>Descripción</h2>
            {cleanDescription ? (
              <div
                className="sanitized-description"
                dangerouslySetInnerHTML={{ __html: cleanDescription }}
              />
            ) : (
              <p className="sanitized-description">
                {game.description_raw || 'Este título no dispone de descripción.'}
              </p>
            )}

            {screenshots.length > 0 && (
              <div style={{ marginTop: '1.75rem' }}>
                <h2>Capturas de pantalla</h2>
                <div className="screenshots-grid">
                  {screenshots.map((shot) => {
                    const safeShot = sanitizeImageUrl(shot.image);
                    if (!safeShot) return null;
                    return (
                      <img
                        key={shot.id}
                        src={safeShot}
                        alt={`Captura de ${game.name}`}
                        loading="lazy"
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          <aside className="panel">
            <h2>Ficha técnica</h2>
            <div className="meta-list">
              <div>
                <span className="meta-label">Géneros</span>
                <span>{genres.length ? genres.join(', ') : 'N/D'}</span>
              </div>
              <div>
                <span className="meta-label">Plataformas</span>
                <span>{platforms.length ? platforms.join(', ') : 'N/D'}</span>
              </div>
              <div>
                <span className="meta-label">Desarrolladores</span>
                <span>{developers.length ? developers.join(', ') : 'N/D'}</span>
              </div>
              <div>
                <span className="meta-label">Distribuidores</span>
                <span>{publishers.length ? publishers.join(', ') : 'N/D'}</span>
              </div>
              {safeWebsite && (
                <div>
                  <span className="meta-label">Sitio web oficial</span>
                  <a
                    href={safeWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                    style={{ marginTop: '0.35rem' }}
                  >
                    Visitar web oficial ↗
                  </a>
                </div>
              )}
            </div>
          </aside>
        </div>
      </article>
    </main>
  );
}
