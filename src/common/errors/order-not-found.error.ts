import { NotFoundError } from './domain.error';

export class OrderNotFoundError extends NotFoundError {
  constructor() {
    super('Pedido no encontrado');

    this.name = 'OrderNotFoundError';
  }
}
