export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export abstract class BusinessRuleError extends DomainError {}
export abstract class UnauthorizedError extends DomainError {}
export abstract class ForbiddenError extends DomainError {}
export abstract class NotFoundError extends DomainError {}
export abstract class ConflictError extends DomainError {}
export abstract class ServiceUnavailableError extends DomainError {}
export abstract class InternalError extends DomainError {}

export class InvalidRequestError extends BusinessRuleError {}
export class InvalidCategoryError extends BusinessRuleError {}
export class AuthenticationError extends UnauthorizedError {}
export class ResourceForbiddenError extends ForbiddenError {}
export class ResourceNotFoundError extends NotFoundError {}
export class ImageNotFoundError extends NotFoundError {}
export class ResourceConflictError extends ConflictError {}
export class ProductUnavailableError extends ConflictError {}
export class DependencyUnavailableError extends ServiceUnavailableError {}
export class UnexpectedDomainError extends InternalError {}
