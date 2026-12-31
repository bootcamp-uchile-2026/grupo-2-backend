import { ConflictError } from './domain.error';

export class InvalidOrderStatusError extends ConflictError {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidOrderStatusError';
  }
}
