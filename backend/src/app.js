import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import actividadRoutes from './routes/actividadRoutes.js';
import { manejadorErrores, rutaNoEncontrada } from './middleware/errores.js';
import authRoutes from './routes/authRoutes.js';
import mongoose from 'mongoose';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/actividades', actividadRoutes);

app.use(rutaNoEncontrada);
app.use(manejadorErrores);

export default app;
