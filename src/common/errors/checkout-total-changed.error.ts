import { ConflictError } from './domain.error';

export class CheckoutTotalChangedError extends ConflictError {
  constructor() {
    super('El total de la compra ha cambiado. Debe revisar nuevamente el resumen del pedido.');
    this.name = 'CheckoutTotalChangedError';
  }
}
