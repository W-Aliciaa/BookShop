import { Request, Response, NextFunction } from 'express';
import { UpdateBookUseCase } from '../../../domain/book/use-cases/update-book';
import { PrismaBookRepository } from '../../../infrastructure/book/repositories/PrismaBookRepository';

export const updateBookController = async (req: Request, res: Response, next: NextFunction) => {
  const id = Number(req.params.id);
  const ownerId = req.userId!;
  const { title, description, price, author } = req.body;

  const prismaBookRepository = new PrismaBookRepository();
  const updateBookUseCase = new UpdateBookUseCase(prismaBookRepository);

  try {
    const updatedBook = await updateBookUseCase.execute({
      id, ownerId, title, description, price, author
    });

    res.status(200).json(updatedBook);
  } catch (error) {
    next(error);
  }
};