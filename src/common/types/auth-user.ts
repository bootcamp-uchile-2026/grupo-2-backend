import type { UserRole } from '../../models/user.entity';

export interface AuthUser {
  id: number;
  role: UserRole;
  sessionId: string;
}
