import request from 'supertest';
import { api } from '../api';
import { prisma } from './test-utils/prisma-client';
import { createUser, signinUser } from './test-utils/create-user';
import { createBook } from './test-utils/create-books';
import { environmentService } from '../infrastructure/EnvironmentService';

beforeAll(() => environmentService.load());
beforeEach(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});
afterAll(async () => await prisma.$disconnect());

describe('POST /books/:id/buy', () => {
  test('Successful purchase: Return 200 and updates book status', async () => {
    await createUser({ email: 'buyer@test.com' });
    const buyerToken = await signinUser({ email: 'buyer@test.com' });

    const book = await createBook();

    const response = await request(api)
      .post(`/books/${book.id}/buy`)
      .set('Authorization', `Bearer ${buyerToken}`);

    expect(response.status).toEqual(200);

    const updatedBook = await prisma.book.findUnique({ where: { id: book.id } });
    expect(updatedBook?.status).toEqual('SOLD');
    expect(updatedBook?.soldAt).not.toBeNull();
  });

  test('Non-existent book: Return 404', async () => {
    await createUser();
    const token = await signinUser();

    const response = await request(api)
      .post(`/books/9999/buy`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toEqual(404);
  });

  test('Purchase of your own book: Return 409', async () => {
    await createUser();
    const token = await signinUser();
    const user = await prisma.user.findFirst();

    const book = await createBook({ ownerId: user!.id });

    const response = await request(api)
      .post(`/books/${book.id}/buy`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toEqual(409);
  });

  test('Book already sold: Return 409', async () => {
    await createUser();
    const token = await signinUser();
    
    const book = await createBook({ status: 'SOLD' });

    const response = await request(api)
      .post(`/books/${book.id}/buy`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toEqual(409);
  });
});