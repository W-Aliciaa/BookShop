import { EntityNotFoundError } from '../../errors/EntityNotFoundError';
import { ForbiddenOperationError } from '../../errors/ForbiddenOperationError';
import { BusinessConflictError } from '../../errors/BusinessConflictError';
import { BookRepository } from '../repositories/BookRepository';

export interface RemoveBookUseCaseInput {
  id: number;
  ownerId: number;
}

export class RemoveBookUseCase {
  private readonly bookRepository: BookRepository;
  constructor(bookRepository: BookRepository) {
    this.bookRepository = bookRepository;
  }

  // recibirá un id del libro  a borrar
  async execute(input: RemoveBookUseCaseInput): Promise<void> {
    const bookToDelete = await this.bookRepository.findById(input.id);

    if (!bookToDelete) {
      throw new EntityNotFoundError('Book', input.id.toString());
    } 
    
    if (input.ownerId !== bookToDelete.ownerId) {
      throw new ForbiddenOperationError('No eres el dueño del libro');
    }

    if (bookToDelete.status === 'SOLD') {
      throw new BusinessConflictError('No se pueden eliminar libros que ya han sido vendidos');
    }

    await this.bookRepository.remove(input.id);
  }
}