import { ConflictError } from './domain.error';

export class InvalidReturnStatusError extends ConflictError {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidReturnStatusError';
  }
}
