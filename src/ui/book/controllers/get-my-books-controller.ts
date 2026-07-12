import { Request, Response, NextFunction } from 'express';
import { PrismaBookRepository } from '../../../infrastructure/book/repositories/PrismaBookRepository';
import { GetMyBooksUseCase } from '../../../domain/book/use-cases/get-my-books';

export const getMyBooksController = async (req: Request, res: Response, next: NextFunction) => {
  const ownerId = req.userId!;

  const prismaBookRepository = new PrismaBookRepository();
  const getMyBooksUseCase = new GetMyBooksUseCase(prismaBookRepository);

  try {
    const myBooks = await getMyBooksUseCase.execute(ownerId);
    res.status(200).json(myBooks);
  } catch (error) {
    next(error);
  }
};