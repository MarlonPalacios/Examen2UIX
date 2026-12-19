import 'dotenv/config';

const required = [
  'MONGODB_URI',
  'CORS_ORIGINS',
  'FIREBASE_API_KEY',
  'FIREBASE_SERVICE_ACCOUNT_PATH',
];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Faltan variables de entorno: ${missing.join(', ')}`);
  process.exit(1);
}

const { default: app } = await import('./app.js');
const { connectDB } = await import('./config/db.js');

const PORT = process.env.PORT || 3000;

try {
  await connectDB();
  app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
} catch (err) {
  console.error('No se pudo iniciar el servidor:', err.message);
  process.exit(1);
}
