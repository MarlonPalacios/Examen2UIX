import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middlewares/validate.js';
import { createPost, listPost, editPost, deletePost } from '../controllers/postController.js';

const router = Router();
const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'ID de MongoDB invalido');
const postBodySchema = z.object({title: z.string().trim().min(1).max(150),content: z.string().trim().min(1).max(5000),
    authorId: z.string().trim().min(1).max(128),}).strict();
const idParamsSchema = z.object({ id: objectId });

router.post('/createPost', validate({body: postBodySchema}), createPost);
router.get('/listPost', listPost);
router.put('/editPost/:id', validate({params: idParamsSchema, body: postBodySchema}), editPost);
router.delete('/deletePost/:id', validate({params: idParamsSchema}),deletePost);

export default router;