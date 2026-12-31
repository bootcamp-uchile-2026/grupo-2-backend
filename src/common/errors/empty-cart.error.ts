import { ConflictError } from './domain.error';

export class EmptyCartError extends ConflictError {
  constructor() {
    super('El carrito de compras está vacío.');
    this.name = 'EmptyCartError';
  }
}
