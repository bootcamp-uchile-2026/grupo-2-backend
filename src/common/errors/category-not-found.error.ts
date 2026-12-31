import { NotFoundError } from './domain.error';

export class CategoryNotFoundError extends NotFoundError {
  constructor() {
    super('Categoría no encontrada');
    this.name = 'CategoryNotFoundError';
  }
}
