import { NotFoundError } from './domain.error';

export class CustomerNotFoundError extends NotFoundError {
  constructor() {
    super('Cliente no encontrado');

    this.name = 'CustomerNotFoundError';
  }
}
