import { firebaseAuth } from '../config/firebase.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
import { AppError } from '../middlewares/errorHandler.js';

export const createUser = async (req, res, next) => {
  const { email, password, nombre, apellido } = req.body;
  let firebaseUser;

  try {
    firebaseUser = await firebaseAuth.createUser({email,password,displayName: `${nombre} ${apellido}`},);
    const user = await User.create({firebaseUid: firebaseUser.uid,email,nombre,apellido,});

    return res.status(201).json({ mensaje: 'Usuario creado', idUsuarioMongo: user._id.toString(), idUsuarioFirebase: firebaseUser.uid,});
  } catch (err) {
    
    if (firebaseUser) {
      try {
        await firebaseAuth.deleteUser(firebaseUser.uid);
      } catch (rollbackErr) {
        // hacemos un rollback por si no se pudo crear el usuario en Firebase.
        console.error('No se fue el man de firebase:', rollbackErr);
      }
    }
    return next(err);
  }
};


const LOGIN_ERRORS = ['EMAIL_NOT_FOUND','INVALID_PASSWORD','INVALID_LOGIN_CREDENTIALS','INVALID_EMAIL',];
export const logIn = async(req, res, next) => {
  try {
    const { email, password } = req.body;
    let response;
    try {
      response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${
        encodeURIComponent(process.env.FIREBASE_API_KEY)}`,{method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, returnSecureToken: true }),});
    } catch {
      throw new AppError(502, 'No se puedo ver si este man era de acá');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const code = String(data?.error?.message || '');
      if (LOGIN_ERRORS.some((c) => code.startsWith(c))) {
        throw new AppError(401, 'Credenciales invalidas');
      }
      if (code.startsWith('USER_DISABLED')) throw new AppError(403, 'Mi loko pa fuera');
      if (code.startsWith('TOO_MANY_ATTEMPTS')) {
        throw new AppError(429, 'No sea insistente, ahi mañana le mueve');
      }
      console.error('[FIREBASE REST]', code);
      throw new AppError(500, 'No hay Sistema');
    }
    const user = await User.findOne({ firebaseUid: data.localId });
    if (!user) throw new AppError(404, 'Este man no es de acá');
    const posts = await Post.find({authorId: { $in: [user.firebaseUid, user._id.toString()] },}).sort({ createdAt: -1 }).lean();
    return res.status(200).json({email: user.email,nombre: user.nombre,apellido: user.apellido,posts,idToken: data.idToken,});
  } catch (err) {
    return next(err);
  }
};


export const logOut = async (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  if (token) {
    try {
      const decoded = await firebaseAuth.verifyIdToken(token);
      await firebaseAuth.revokeRefreshTokens(decoded.uid);
    } catch (err) {
      console.warn('El token de este man a saber que pedo:', err.code || err.message);
    }
  }

  return res.status(200).json({ mensaje: 'cheque loko. Pasala tuani.' });
};