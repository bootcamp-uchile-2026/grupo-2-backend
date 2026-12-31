import { ConflictError } from './domain.error';

export class FavoriteAlreadyExistsError extends ConflictError {
  constructor() {
    super('El producto ya está en favoritos.');
    this.name = 'FavoriteAlreadyExistsError';
  }
}
