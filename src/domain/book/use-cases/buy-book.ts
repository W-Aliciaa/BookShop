import { EntityNotFoundError } from '../../errors/EntityNotFoundError';
import { BusinessConflictError } from '../../errors/BusinessConflictError';
import { BookRepository } from '../repositories/BookRepository';
import { EventBus } from '../../shared/EventBus';
import { DomainEvent } from '../../shared/DomainEvent';


export class BookSoldEvent extends DomainEvent {
  readonly name = 'book.sold';
  constructor(public readonly bookId: number, public readonly ownerId: number) { super(); }
}

export class BuyBookUseCase {
  constructor(
    private readonly bookRepository: BookRepository,
    private readonly eventBus: EventBus
  ) {}

  async execute(bookId: number, buyerId: number): Promise<void> {
    const book = await this.bookRepository.findById(bookId);

    if (!book) throw new EntityNotFoundError('Book', bookId.toString());
    
    // Un libro vendido no puede volver a comprarse
    if (book.status === 'SOLD') throw new BusinessConflictError('Este libro ya ha sido vendido');
    
    // Un usuario no puede comprar sus propios libros
    if (book.ownerId === buyerId) throw new BusinessConflictError('No puedes comprar tu propio libro');

    // Actualizamos el estado a SOLD
    await this.bookRepository.updateStatusToSold(bookId);

    // Emitimos evento para que se envíe el correo al propietario
    this.eventBus.publish(new BookSoldEvent(book.id, book.ownerId));
  }
}