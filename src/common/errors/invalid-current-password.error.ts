import { BusinessRuleError } from './domain.error';

export class InvalidCurrentPasswordError extends BusinessRuleError {
  constructor() {
    super('La contraseña actual es incorrecta.');
    this.name = 'InvalidCurrentPasswordError';
  }
}
