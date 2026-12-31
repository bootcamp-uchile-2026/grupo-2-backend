import { BusinessRuleError } from './domain.error';

export class ReviewNotAllowedError extends BusinessRuleError {
  constructor() {
    super('El cliente solo puede valorar productos de pedidos entregados');
    this.name = 'ReviewNotAllowedError';
  }
}
