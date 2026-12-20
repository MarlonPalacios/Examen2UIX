import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate.js';
import { createUser, logIn, logOut } from '../controllers/authController.js';

/* Variables para validar la información del usuario*/
const router = Router();
const email = z.string().trim().toLowerCase().email().max(254);
const nombreApellido = z.string().trim().min(1).max(60);
const createUserSchema = z.object({email,password: z.string().min(6,'El Mínimo son 6 Caracteres').max(128,'El Máximo son 128 caracteres'), 
    nombre: nombreApellido, apellido: nombreApellido}).strict();
const logInSchema = z.objet({email, password: z.string().min(1).max(128)},).strict();

router.POST('/createUser',validate({body: createUserSchema}), createUser);
router.POST('/longIn', validate({ body: logInSchema}), logIn);
router.POST('/logOut',logOut);

export default router;