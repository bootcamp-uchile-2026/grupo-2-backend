import { BusinessRuleError } from './domain.error';

export class InvalidReturnError extends BusinessRuleError {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidReturnError';
  }
}
