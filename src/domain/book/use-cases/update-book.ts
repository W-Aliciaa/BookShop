import { EntityNotFoundError } from '../../errors/EntityNotFoundError';
import { ForbiddenOperationError } from '../../errors/ForbiddenOperationError';
import { BusinessConflictError } from '../../errors/BusinessConflictError';
import { BookRepository } from '../repositories/BookRepository';
import { Book } from '../Book';

export interface UpdateBookUseCaseInput {
  id: number;
  ownerId: number;
  title: string;
  description: string;
  price: number;
  author: string;
}

export class UpdateBookUseCase {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(input: UpdateBookUseCaseInput): Promise<Book> {
    const book = await this.bookRepository.findById(input.id);

    if (!book) throw new EntityNotFoundError('Book', input.id.toString());
    
    //Solo el propietario puede editar
    if (book.ownerId !== input.ownerId) {
      throw new ForbiddenOperationError('No eres el dueño de este libro');
    }
    if (book.status === 'SOLD') {
      throw new BusinessConflictError('No se pueden editar libros que ya han sido vendidos');
    }

    return this.bookRepository.update(input.id, {
      title: input.title,
      description: input.description,
      price: input.price,
      author: input.author,
    });
  }
}