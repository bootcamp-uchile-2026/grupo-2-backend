import { NotFoundError } from './domain.error';

export class CartItemNotFoundError extends NotFoundError {
  constructor() {
    super('Producto no encontrado en el carrito.');
    this.name = 'CartItemNotFoundError';
  }
}
