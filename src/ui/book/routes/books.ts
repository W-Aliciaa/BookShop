import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { createBookController } from '../controllers/create-book-controller';
import { removeBookController } from '../controllers/remove-book-controller';
import { authenticationMiddleware } from '../../user/middlewares/authentication-middleware';
import { findBooksController } from '../controllers/find-book-controller';
import { buyBookController } from '../controllers/buy-book-controller';
import { updateBookController } from '../controllers/update-book-controller';

const prisma = new PrismaClient();
export const booksRouter = Router();

booksRouter.get('/', findBooksController);

booksRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const book = await prisma.book.findUnique({ where: { id } });

    if (!book) {
      res.status(404).json({ error: 'Libro no encontrado' });
      return;
    }

    res.json(book);
  } catch {
    res.status(500).json({ error: 'Error al obtener el libro' });
  }
});

booksRouter.post('/', [authenticationMiddleware, createBookController]);

booksRouter.post('/:id/buy', [authenticationMiddleware, buyBookController]);
booksRouter.put('/:id', [authenticationMiddleware, updateBookController]);
booksRouter.delete('/:id', [authenticationMiddleware, removeBookController]);