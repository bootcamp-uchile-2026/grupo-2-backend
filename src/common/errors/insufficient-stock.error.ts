import { ConflictError } from './domain.error';

export class InsufficientStockError extends ConflictError {
  constructor(productName: string) {
    super(`Stock insuficiente para el producto: ${productName}.`);
    this.name = 'InsufficientStockError';
  }
}
