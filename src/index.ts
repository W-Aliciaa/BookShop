import { api } from './api';
import { environmentService } from './infrastructure/EnvironmentService';
import Sentry from '@sentry/node';
import cron from 'node-cron';
import { Job, Worker } from 'bullmq';
import { PrismaUserRepository } from './infrastructure/user/repositories/PrismaUserRepository';
import { NodemailerEmailService } from './infrastructure/shared/NodemailerEmailService';
import { nodeEventBus } from './infrastructure/shared/NodeEventBus';
import { UserRemovedEvent } from './domain/user/events/UserRemovedEvent';
import { PrismaBookRepository } from './infrastructure/book/repositories/PrismaBookRepository';
import { BookSoldEvent } from './domain/book/use-cases/buy-book';

environmentService.load();

const { PORT, SENTRY_DSN, NODE_ENV, REDIS_URL } = environmentService.get();

Sentry.init({
  dsn: SENTRY_DSN,
  environment: NODE_ENV,
});

api.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

// Se ejecuta una vez a la semana
cron.schedule('0 0 * * 0', async () => {
  console.log('Ejecutando revisión de precios de libros antiguos...');
  const bookRepository = new PrismaBookRepository();
  const oldBooks = await bookRepository.findOldPublishedBooks(7);
  
  const emailService = new NodemailerEmailService();
  const userRepository = new PrismaUserRepository();

  for (const book of oldBooks) {
    const owner = await userRepository.findById(book.ownerId);
    if (owner) {
      await emailService.send({
        email: owner.email,
        subject: 'Sugerencia: Revisa el precio de tu libro',
        message: `Hola, tu libro "${book.title}" lleva más de 7 días publicado. Te sugerimos bajar el precio para aumentar las ventas.`
      });
    }
  }
});

const redisUrl = new URL(REDIS_URL);
const workerCollection = {
  connection: {
    host: redisUrl.hostname,
    port: Number(redisUrl.port),
  },
};

new Worker(
  'user-welcome-email',
  async (job: Job<{ email: string; name: string }>) => {
    // process message
    console.log('worker recibiendo mensaje de cola');
    const emailService = new NodemailerEmailService();
    try {
      await emailService.send({
        email: job.data.email,
        message: `Bienvenido a Bookshop ${job.data.name}`,
        subject: 'Libro creado satisfactoriamente',
      });
    } catch (error) {
      console.log(error);
    }
  },
  workerCollection,
);

new Worker(
  'user-book-created-email',
  async (job: Job<{ userId: string; bookName: string }>) => {
    console.log('worker recibiendo mensaje de cola');
    const userRepository = new PrismaUserRepository();
    const user = await userRepository.findById(Number(job.data.userId));
    const emailService = new NodemailerEmailService();
    emailService.send({
      email: user?.email ?? '',
      message: `Buenas ${user?.name}, el libro ${job.data.bookName} ha sido creado correctamente.`,
      subject: 'Libro creado satisfactoriamente',
    });
  },
  workerCollection,
);

nodeEventBus.subscribe('user.removed', async (event) => {
  const userRemovedEvent = event as UserRemovedEvent;
  console.log('eyeyey usuario borrado: ' + userRemovedEvent.userId);
  // borrar todos los books pertenecientes al usuario userRemovedEvent.userId
});

nodeEventBus.subscribe('book.sold', async (event) => {
  const bookSoldEvent = event as BookSoldEvent;
  
  const userRepository = new PrismaUserRepository();
  const emailService = new NodemailerEmailService();

  const owner = await userRepository.findById(bookSoldEvent.ownerId);
  
  if (owner) {
    await emailService.send({
      email: owner.email,
      subject: '¡Enhorabuena! Has vendido un libro',
      message: `Hola ${owner.name}, alguien ha comprado tu libro con ID ${bookSoldEvent.bookId}. El estado ha pasado a SOLD.`,
    });
    console.log(`Email de venta enviado a ${owner.email}`);
  }
});