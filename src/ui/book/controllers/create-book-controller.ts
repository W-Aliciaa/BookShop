import { Request, Response, NextFunction } from 'express';
import { CreateBookUseCase } from '../../../domain/book/use-cases/create-book';
import { PrismaBookRepository } from '../../../infrastructure/book/repositories/PrismaBookRepository';

import { z } from 'zod';
import { BullQueueService } from '../../../infrastructure/shared/BullQueueService';

const createBookValidationSchema = z.object({
  title: z.string().min(5, 'Min length for title is 5 characters'),
  description: z.string().min(30, 'Min length for descrription is 30 characters'),
  price: z.number().positive('Price can not be negative'),
  author: z.string().min(3, 'Min length for author is 3 characters'),
});

export const createBookController = async (req: Request, res: Response, next: NextFunction) => {
  // const { name, description, price } = req.body;

  // validamos datos que obtenemos de la request
  // if (!name || !description || !price) {
  //   res.status(500).json({ error: 'Los campos name, description y price son obligatorios' });
  //   return;
  // }

  try {
    const { title, description, price, author } = createBookValidationSchema.parse(req.body);

    const prismaBookRepository = new PrismaBookRepository();
    const queueService = new BullQueueService();

    const createBookUseCase = new CreateBookUseCase(prismaBookRepository, queueService);

    const newBook = await createBookUseCase.execute({
      title,
      description,
      price,
      author,
      ownerId: req.userId!,
    });

    res.status(201).json(newBook);
  } catch (error) {
    next(error);
  }
};