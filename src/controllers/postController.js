import Post from '../models/Post.js';
import { AppError } from '../middlewares/errorHandler.js';

export const createPost = async (req, res, next) => {
  try {
    const { title, content, authorId } = req.body;
    const post = await Post.create({ title, content, authorId });
    return res.status(201).json({ Mensaje: 'Post creado exitosamente', postId: post._id.toString() });
  } catch (err) {
    return next(err);
  }
};

export const listPost = async (req, res, next) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({ posts });
  } catch (err) {
    return next(err);
  }
};

export const editPost = async (req, res, next) => {
  try {
    const { title, content, authorId } = req.body;
    const post = await Post.findByIdAndUpdate( req.params.id, { title, content, authorId },{ new: true, runValidators: true });
    if (!post) throw new AppError(404, 'Post no encontrado');
    return res.status(200).json({ mensaje: 'Post actualizado exitosamente' });
  } catch (err) {
    return next(err);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) throw new AppError(404, 'Post no encontrado');
    return res.status(200).json({ mensaje: 'Post eliminado exitosamente' });
  } catch (err) {
    return next(err);
  }
};
