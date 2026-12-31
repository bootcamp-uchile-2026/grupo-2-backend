import { NotFoundError } from './domain.error';

export class ReviewNotFoundError extends NotFoundError {
  constructor() {
    super('Valoración no encontrada');
    this.name = 'ReviewNotFoundError';
  }
}
