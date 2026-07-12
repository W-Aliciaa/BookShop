import request from 'supertest';
import { api } from '../api';
import { prisma } from './test-utils/prisma-client';
import { createBook } from './test-utils/create-books';
import { environmentService } from '../infrastructure/EnvironmentService';

beforeAll(() => environmentService.load());
beforeEach(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});
afterAll(async () => await prisma.$disconnect());

describe('GET /books', () => {
  test('Paginated retrieval of results', async () => {
    await createBook({ title: 'Book 1' });
    await createBook({ title: 'Book 2' });
    await createBook({ title: 'Book 3' });

    const response = await request(api).get('/books?page=1&limit=2');

    expect(response.status).toEqual(200);
    expect(response.body.data.length).toEqual(2);
    expect(response.body.meta.total).toEqual(3);
  });

  test('Exclusion of sold books', async () => {
    await createBook({ title: 'Published Book', status: 'PUBLISHED' });
    await createBook({ title: 'Sold Book', status: 'SOLD' });

    const response = await request(api).get('/books');

    expect(response.status).toEqual(200);
    expect(response.body.data.length).toEqual(1);
    expect(response.body.data[0].title).toEqual('Published Book');
  });

  test('Partial search by title and author', async () => {
    await createBook({ title: 'Harry Potter', author: 'J.K. Rowling' });
    await createBook({ title: 'El señor de los anillos', author: 'J.R.R. Tolkien' });

    // Buscar por título
    const responseTitle = await request(api).get('/books?search=Potter');
    expect(responseTitle.status).toEqual(200);
    expect(responseTitle.body.data.length).toEqual(1);
    expect(responseTitle.body.data[0].title).toEqual('Harry Potter');

    // Buscar por autor
    const responseAuthor = await request(api).get('/books?search=Tolkien');
    expect(responseAuthor.status).toEqual(200);
    expect(responseAuthor.body.data.length).toEqual(1);
    expect(responseAuthor.body.data[0].author).toEqual('J.R.R. Tolkien');
  });
});