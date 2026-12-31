import { ConflictError } from './domain.error';

export class DuplicateEmailError extends ConflictError {
  constructor() {
    super('El correo electrónico ya está registrado');

    this.name = 'DuplicateEmailError';
  }
}
