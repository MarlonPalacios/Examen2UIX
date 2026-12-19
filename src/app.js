import express from 'express';
import { corsMiddleware } from './config/cors.js';
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.use(corsMiddleware());
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => res.status(200).json({ mensaje: 'API funcionando' }));

app.use('/', authRoutes);
app.use('/', postRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
