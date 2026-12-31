import { ConflictError } from './domain.error';

export class ReviewAlreadyExistsError extends ConflictError {
  constructor() {
    super('El cliente ya ha valorado este producto');
    this.name = 'ReviewAlreadyExistsError';
  }
}
