import { BusinessRuleError } from './domain.error';

export class InvalidProductError extends BusinessRuleError {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidProductError';
  }
}
