import cors from 'cors';
import { AppError } from '../middlewares/errorHandler.js';

const getAllowedOrigins = () =>
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o && o !== '*');

export const corsMiddleware = () => {
  const allowed = getAllowedOrigins();

  return cors({
    origin(origin, callback) {
      if (!origin || allowed.includes(origin)) return callback(null, true);
      return callback(new AppError(403, 'Origen no permitido por CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  });
};
