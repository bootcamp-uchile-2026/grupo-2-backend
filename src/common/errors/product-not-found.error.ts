import { NotFoundError } from './domain.error';

export class ProductNotFoundError extends NotFoundError {
  constructor() {
    super('Producto no encontrado');

    this.name = 'ProductNotFoundError';
  }
}
