import { NotFoundError } from './domain.error';

export class ProducerNotFoundError extends NotFoundError {
  constructor() {
    super('Productor no encontrado');
    this.name = 'ProducerNotFoundError';
  }
}
