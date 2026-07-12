import { NextFunction, Request, Response } from 'express';
import { BuyBookUseCase } from '../../../domain/book/use-cases/buy-book';
import { PrismaBookRepository } from '../../../infrastructure/book/repositories/PrismaBookRepository';
import { nodeEventBus } from '../../../infrastructure/shared/NodeEventBus';

export const buyBookController = async (req: Request, res: Response, next: NextFunction) => {
  const bookId = Number(req.params.id);
  const buyerId = req.userId!;

  const prismaBookRepository = new PrismaBookRepository();
  const buyBookUseCase = new BuyBookUseCase(prismaBookRepository, nodeEventBus);

  try {
    await buyBookUseCase.execute(bookId, buyerId);

    res.status(200).json({ message: 'Compra realizada con éxito' });
  } catch (error) {
    next(error);
  }
};