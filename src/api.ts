import express from 'express';
import { booksRouter } from './ui/book/routes/books';
import { userRouter } from './ui/user/routes/user-route';
import { errorHandlerMiddleware } from './ui/shared/middlewares/error-handler-middleware';
import { authenticationMiddleware } from './ui/user/middlewares/authentication-middleware';
import { getMyBooksController } from './ui/book/controllers/get-my-books-controller';

const api = express();

api.use(express.json());

api.get('/me/books', [authenticationMiddleware, getMyBooksController]);

api.use('/books', booksRouter);
api.use('/authentication', userRouter);

api.use(errorHandlerMiddleware);

export { api };