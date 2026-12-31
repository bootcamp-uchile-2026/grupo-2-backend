import { NotFoundError } from './domain.error';

export class ReturnNotFoundError extends NotFoundError {
  constructor() {
    super('Devolución no encontrada');
    this.name = 'ReturnNotFoundError';
  }
}
