import { prisma } from './prisma-client';

// Crea un libro en la base de datos.
// Si no se proporciona un userId válido, crea un usuario real primero
// para evitar violaciones de la clave foránea Book_userId_fkey.
export async function createBook(
  overrides: { title?: string; description?: string; price?: number; author?: string; ownerId?: number; status?: 'PUBLISHED' | 'SOLD' } = {},
) {
  // Si no se ha proporcionado un userId, creamos un usuario real en la BD
  let ownerId = overrides.ownerId;
  if (!ownerId) {
    const user = await prisma.user.create({
      data: {
        email: 'create-book-user@domain.com',
        password: 'hashedPassword123*',
        name: 'Book',
      },
    });
    ownerId = user.id;
  }

  return prisma.book.create({
    data: {
      title: 'Test Book',
      description: 'Test Description very very long to not break the validation rules',
      price: 29.99,
      author: 'Test Author',
      ownerId,
      status: overrides.status ?? 'PUBLISHED',
      ...overrides,
    },
  });
}