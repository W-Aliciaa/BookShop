import { Pagination } from '../../shared/Pagination';
import { Book } from '../Book';
import { BookRepository } from '../repositories/BookRepository';

interface BookFilterQuery {
  search?: string;
}

export type FindBooksUseCaseInput = Pagination & BookFilterQuery;

export class FindBooksUseCase {
  constructor(private readonly bookRepository: BookRepository) {}

  async execute(
    criteria: FindBooksUseCaseInput,
  ): Promise<{ books: Book[]; total: number }> {
    const { books, total } = await this.bookRepository.findMany(criteria);

    return {
      books,
      total,
    };
  }
}
