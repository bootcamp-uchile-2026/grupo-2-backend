import { NotFoundError } from './domain.error';

export class AddressNotFoundError extends NotFoundError {
  constructor() {
    super('Dirección no encontrada.');
    this.name = 'AddressNotFoundError';
  }
}
