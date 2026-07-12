import { Book } from '../../../domain/book/Book';
import { Prisma, Book as PrismaBook } from '@prisma/client';
import { BookRepository } from '../../../domain/book/repositories/BookRepository';
import { CreateBookUseCaseInput } from '../../../domain/book/use-cases/create-book';
import { FindBooksUseCaseInput } from '../../../domain/book/use-cases/find-books';
import { prisma } from '../../prisma-client';


export class PrismaBookRepository implements BookRepository {
  private readonly prisma = prisma;


  private mapToDomain(bookDb: PrismaBook): Book {
    return new Book({
      id: bookDb.id,
      title: bookDb.title,
      description: bookDb.description,
      price: bookDb.price,
      author: bookDb.author,
      status: bookDb.status as 'PUBLISHED' | 'SOLD',
      ownerId: bookDb.ownerId,
      soldAt: bookDb.soldAt,
      createdAt: bookDb.createdAt,
      updatedAt: bookDb.updatedAt,
    });
  }

  async findById(id: number): Promise<Book | null> {
    const bookDb = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!bookDb) return null;
    return this.mapToDomain(bookDb);
  }

  async create(params: CreateBookUseCaseInput): Promise<Book> {
    const bookDb = await this.prisma.book.create({
      data: {
        title: params.title,
        description: params.description,
        price: params.price,
        author: params.author,
        ownerId: params.ownerId,
      },
    });

    return this.mapToDomain(bookDb);
  }

  async remove(id: number): Promise<void> {
    await this.prisma.book.delete({
      where: { id },
    });
  }

  async update(id: number, data: Partial<Book>): Promise<Book> {
    const updatedBook = await this.prisma.book.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        author: data.author,
      },
    });
    return this.mapToDomain(updatedBook);
  }

  async updateStatusToSold(id: number): Promise<void> {
    await this.prisma.book.update({
      where: { id },
      data: { status: 'SOLD', soldAt: new Date() },
    });
  }

  async findMany(
    criteria: FindBooksUseCaseInput,
  ): Promise<{ books: Book[]; total: number }> {
    
    const where: Prisma.BookWhereInput = criteria.search
      ? {
          status: 'PUBLISHED',
          OR: [
            { title: { contains: criteria.search, mode: 'insensitive' as const } },
            { author: { contains: criteria.search, mode: 'insensitive' as const } },
          ],
        }
      : { 
          status: 'PUBLISHED' 
        };

    const { page, limit } = criteria;
    const booksDb = await this.prisma.book.findMany({
      skip: (page - 1) * limit,
      take: limit,
      where,
    });

    const total = await this.prisma.book.count({ where });

    const books = booksDb.map((bookDb) => this.mapToDomain(bookDb));

    return { books, total };
  }

  async findOldPublishedBooks(daysThreshold: number): Promise<Book[]> {
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - daysThreshold);

    const booksDb = await this.prisma.book.findMany({
      where: { status: 'PUBLISHED', createdAt: { lt: thresholdDate } },
    });
    
    return booksDb.map((bookDb) => this.mapToDomain(bookDb));
  }

  async findByOwnerId(ownerId: number): Promise<Book[]> {
    const booksDb = await this.prisma.book.findMany({
      where: { ownerId },
    });
    return booksDb.map((bookDb) => this.mapToDomain(bookDb));
  }

}