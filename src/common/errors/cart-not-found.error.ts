import { NotFoundError } from './domain.error';

export class CartNotFoundError extends NotFoundError {
  constructor() {
    super('Carrito no encontrado.');
    this.name = 'CartNotFoundError';
  }
}
