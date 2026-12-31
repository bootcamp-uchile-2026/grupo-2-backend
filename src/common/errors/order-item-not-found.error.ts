import { NotFoundError } from './domain.error';

export class OrderItemNotFoundError extends NotFoundError {
  constructor() {
    super('Ítem del pedido no encontrado');
    this.name = 'OrderItemNotFoundError';
  }
}
