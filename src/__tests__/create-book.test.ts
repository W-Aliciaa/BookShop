import request from 'supertest';
import { api } from '../api';
import { prisma } from './test-utils/prisma-client';
import { createUser, signinUser } from './test-utils/create-user';
import { environmentService } from '../infrastructure/EnvironmentService';

beforeAll(() => {
  environmentService.load();
});

beforeEach(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /books', () => {
  test('Returns a response with status code 201 and the created book', async () => {
    await createUser();
    const token = await signinUser();

    const response = await request(api)
      .post('/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'book test 1',
        description: 'fancy description long enough to pass trough validations',
        price: 3.99,
        author: 'J.R.R. Tolkien'
      });

    expect(response.status).toEqual(201);

    expect(response.body.title).toEqual('book test 1');
    expect(response.body.description).toBeDefined();
    expect(response.body.price).toEqual(3.99);
    expect(response.body.author).toEqual('J.R.R. Tolkien');
    expect(response.body.id).toBeDefined();
    expect(response.body.createdAt).toBeDefined();
    expect(response.body.status).toEqual('PUBLISHED');

    const createdBookId = response.body.id;

    const book = await prisma.book.findUnique({
      where: {
        id: createdBookId,
      },
    });

    expect(book).toBeDefined();
  });

  test('An error is returned when name, description or price is not sent', async () => {
    await createUser();
    const token = await signinUser();

    const noDescriptionResponse = await request(api)
      .post('/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'book test 1',
        price: 3.99,
        author: 'Author'
      });

    expect(noDescriptionResponse.status).toEqual(400);

    const noTitleResponse = await request(api)
      .post('/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        description: 'book desc',
        price: 3.99,
        author: 'Author'
      });

    expect(noTitleResponse.status).toEqual(400);

    const noPriceResponse = await request(api)
      .post('/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'book test 1',
        description: 'book desc',
        author: 'Author'
      });

    expect(noPriceResponse.status).toEqual(400);

    const noAuthorResponse = await request(api)
      .post('/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'book test 1',
        description: 'book desc',
        price: 3.99,

      });

    expect(noAuthorResponse.status).toEqual(400);
  });

  test('Returns a 401 status code when token is not present', async () => {
    const response = await request(api).post('/books').send({
      title: 'book test 1',
      description: 'fancy desc long enough for the validation',
      price: 3.99,
      author: 'Author'
    });

    expect(response.status).toEqual(401);
  });

  test('Returns a 401 status code when token is not valid', async () => {
    const response = await request(api)
      .post('/books')
      .set('Authorization', 'Bearer eynfoians.dosidsods.cinuiovbf')
      .send({
        title: 'book test 1',
        description: 'fancy desc long enough for the validation',
        price: 3.99,
        author: 'Author'
      });

    expect(response.status).toEqual(401);
  });
});