import { api } from '../api';
import { environmentService } from '../infrastructure/EnvironmentService';
import { createBook } from './test-utils/create-books';
import { createUser, signinUser, CREDENTIALS } from './test-utils/create-user';
import { prisma } from './test-utils/prisma-client';
import request from 'supertest';

beforeAll(() => {
  environmentService.load();
});

// Limpiamos libros y usuarios antes de cada test para evitar
// efectos secundarios entre pruebas y entre ficheros de test.
beforeEach(async () => {
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('DELETE /book/:id', () => {
  test('Return a 204 status code when a book is removed successfully', async () => {
    // Creamos un usuario real y obtenemos un token JWT válido
    await createUser();
    const token = await signinUser();

    // Obtenemos el ID del usuario recién creado para asociarlo al libro
    const user = await prisma.user.findUniqueOrThrow({ where: { email: CREDENTIALS.email } });

    // Creamos un libro asociado al usuario real
    const createdBook = await createBook({ ownerId: user.id });

    // Borramos el libro autenticándonos con el token
    const response = await request(api)
      .delete(`/books/${createdBook.id}`)
      .set('Authorization', `Bearer ${token}`);

    // Verificamos que la respuesta sea 204 (sin contenido)
    expect(response.status).toEqual(204);

    // Verificamos que el libro ya no existe en la base de datos
    const removedBook = await prisma.book.findUnique({ where: { id: createdBook.id } });
    expect(removedBook).toBeNull();
  });

  test('Return a 404 status code error when trying to remove a not existing book', async () => {
    // Creamos un usuario y obtenemos un token para autenticar la petición
    await createUser();
    const token = await signinUser();

    // Intentamos borrar un libro inexistente con un token válido.
    // El middleware de autenticación deja pasar la petición, pero el caso de uso
    // lanza PRODUCT_NOT_FOUND y el controlador devuelve 500.
    const response = await request(api)
      .delete(`/books/545`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toEqual(404);
  });
});