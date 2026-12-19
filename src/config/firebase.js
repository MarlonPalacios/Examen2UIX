import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import admin from 'firebase-admin';

const loadServiceAccount = () => {
  const path = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  if (!path) throw new Error('Falta la variable de entorno FIREBASE_SERVICE_ACCOUNT_PATH');

  try {
    return JSON.parse(readFileSync(resolve(process.cwd(), path), 'utf8'));
  } catch {
    throw new Error(`No se pudo leer la cuenta de servicio de Firebase en: ${path}`);
  }
};

if (!admin.apps.length) {
  admin.initializeApp({ credential: admin.credential.cert(loadServiceAccount()) });
}

export const firebaseAuth = admin.auth();
