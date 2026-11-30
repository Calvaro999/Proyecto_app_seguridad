import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { fetchFromRawg, sanitizeGamesQuery, validateGameId } from './rawgClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProd = process.env.NODE_ENV === 'production';
const PORT = Number.parseInt(process.env.PORT, 10) || 3001;

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(
    helmet({
      contentSecurityPolicy: isProd
        ? {
            directives: {
              defaultSrc: ["'self'"],
              imgSrc: ["'self'", 'data:', 'https://media.rawg.io'],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'"],
              connectSrc: ["'self'"],
            },
          }
        : false,
    })
  );

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
      methods: ['GET'],
    })
  );

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Demasiadas peticiones. Inténtalo de nuevo más tarde.' },
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    const key = process.env.RAWG_API_KEY;
    res.json({
      ok: true,
      configured: Boolean(key && key !== 'tu_api_key_de_rawg_aqui'),
    });
  });

  app.get('/api/games', async (req, res, next) => {
    try {
      const params = sanitizeGamesQuery(req.query);
      const data = await fetchFromRawg('/games', params);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/genres', async (_req, res, next) => {
    try {
      const params = new URLSearchParams({ page_size: '30', ordering: '-games_count' });
      const data = await fetchFromRawg('/genres', params);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/platforms', async (_req, res, next) => {
    try {
      const params = new URLSearchParams({ page_size: '20', ordering: '-games_count' });
      const data = await fetchFromRawg('/platforms', params);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/games/:id', async (req, res, next) => {
    try {
      const id = validateGameId(req.params.id);
      const data = await fetchFromRawg(`/games/${id}`);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/games/:id/screenshots', async (req, res, next) => {
    try {
      const id = validateGameId(req.params.id);
      const params = new URLSearchParams({ page_size: '12' });
      const data = await fetchFromRawg(`/games/${id}/screenshots`, params);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  if (isProd) {
    const distPath = path.resolve(__dirname, '../dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    const message = status >= 500 && !err.status
      ? 'Error interno del servidor.'
      : err.message;
    res.status(status).json({ error: message });
  });

  return app;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[BFF] Servidor proxy RAWG escuchando en http://localhost:${PORT}`);
  });
}
