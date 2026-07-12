import { Book } from '../Book';
import { CreateBookUseCaseInput } from '../use-cases/create-book';
import { FindBooksUseCaseInput } from '../use-cases/find-books';

export interface BookRepository {
  create: (params: CreateBookUseCaseInput) => Promise<Book>;
  remove: (id: number) => Promise<void>;
  findById: (id: number) => Promise<Book | null>;
  updateStatusToSold: (id: number) => Promise<void>;
  update: (id: number, data: Partial<Book>) => Promise<Book>;
  findMany: (criteria: FindBooksUseCaseInput) => Promise<{ books: Book[]; total: number }>;
  findOldPublishedBooks: (daysThreshold: number) => Promise<Book[]>; //tarea que se ejecuta automáticamente (cron job)
  findByOwnerId: (ownerId: number) => Promise<Book[]>;
}