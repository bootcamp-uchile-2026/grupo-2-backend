import { ConflictError } from './domain.error';

export class InsufficientGreenPointsError extends ConflictError {
  constructor() {
    super('El cliente no dispone de suficientes puntos verdes.');
    this.name = 'InsufficientGreenPointsError';
  }
}
