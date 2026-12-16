import 'dotenv/config';
import app from './app.js';
import { conectarDB } from './config/db.js';

const PORT = process.env.PORT || 4000;

try {
  await conectarDB(process.env.MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`API escuchando en http://localhost:${PORT}`);
  });
} catch (err) {
  console.error('No se pudo conectar a MongoDB:', err.message);
  process.exit(1);
}
