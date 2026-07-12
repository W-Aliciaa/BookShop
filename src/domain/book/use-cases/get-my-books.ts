import { Book } from '../Book';
import { BookRepository } from '../repositories/BookRepository';

export class GetMyBooksUseCase {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(ownerId: number): Promise<Book[]> {
    return this.bookRepository.findByOwnerId(ownerId);
  }
}