import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.isOperational = true;
  }
}

export const notFound = (req, res, next) => {
  next(new AppError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
};

const firebaseAuthErrorMap = {
  'auth/email-already-exists': [409, 'El correo ya esta registrado'],
  'auth/invalid-email': [400, 'El correo no es valido'],
  'auth/invalid-password': [400, 'La contrasena no es valida (minimo 6 caracteres)'],
  'auth/weak-password': [400, 'La contrasena es demasiado debil'],
  'auth/id-token-expired': [401, 'Token expirado'],
  'auth/argument-error': [401, 'Token invalido'],
  'auth/user-not-found': [404, 'Usuario no encontrado'],
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = 500;
  let message = 'Error interno del servidor';
  let details;

  if (err instanceof AppError) {
    status = err.status;
    message = err.message;
  } else if (err instanceof ZodError) {
    status = 400;
    message = 'Datos de entrada invalidos';
    details = err.issues.map((i) => ({ campo: i.path.join('.'), mensaje: i.message }));
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'JSON mal formado';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'El cuerpo de la peticion es demasiado grande';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Identificador invalido';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = 'Datos de entrada invalidos';
  } else if (err.code === 11000) {
    status = 409;
    message = 'Ya existe un registro con esos datos';
  } else if (typeof err.code === 'string' && firebaseAuthErrorMap[err.code]) {
    [status, message] = firebaseAuthErrorMap[err.code];
  }

  // Solo se registra en el servidor; nunca se envia el stack al cliente.
  if (status >= 500) console.error('[ERROR]', err);

  const body = { error: message };
  if (details) body.detalles = details;
  res.status(status).json(body);
};
