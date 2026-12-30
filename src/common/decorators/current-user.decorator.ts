import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRole } from '../../models/user.entity';

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const request = context.switchToHttp().getRequest<{ user: { id: number; role: UserRole; sessionId: string } }>();
  return request.user;
});
