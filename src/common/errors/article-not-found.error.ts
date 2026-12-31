import { NotFoundError } from './domain.error';

export class ArticleNotFoundError extends NotFoundError {
  constructor() {
    super('Artículo no encontrado');

    this.name = 'ArticleNotFoundError';
  }
}
