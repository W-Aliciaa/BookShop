import { QueueService } from '../../shared/QueueService';
import { Book } from '../Book';
import { BookRepository } from '../repositories/BookRepository';

export interface CreateBookUseCaseInput {
  title: string;
  description: string;
  price: number;
  author: string;
  ownerId: number;
}

export class CreateBookUseCase {
  constructor(
    private readonly bookRepository: BookRepository,
    private readonly queueService: QueueService,
  ) {}

  // al caso de uso llegará name, description y price.
  async execute(input: CreateBookUseCaseInput): Promise<Book> {
    // regla de negocio: no se pueden crear libros con precio < 0
    if (input.price < 0) {
      throw new Error('No se pueden crear libros con precio negativo');
    }

    // caso de uso --> guardar libro.
    const book = await this.bookRepository.create(input);

    this.queueService.sendBookCreatedEmail({
      userId: input.ownerId.toString(),
      bookName: book.title,
    });

    // Devolverá un book.
    return book;
  }
}