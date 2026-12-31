import { NotFoundError } from './domain.error';

export class FavoriteNotFoundError extends NotFoundError {
  constructor() {
    super('Favorito no encontrado.');
    this.name = 'FavoriteNotFoundError';
  }
}
