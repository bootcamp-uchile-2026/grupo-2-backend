import type { AuthUser } from '../../common/types/auth-user';
import { SessionsService } from '../sessions.service';
import { isUUID } from 'class-validator';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity, UserRole } from '../../models/user.entity';
import { Request } from 'express';

interface JwtPayload {
  sub: number;
  role: UserRole;
  sid: string;
  iat: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly sessionsService: SessionsService,
  ) {
    const secret = configService.get<string>('JWT_SECRET');

    if (!secret) {
      throw new Error('JWT_SECRET no está configurado');
    }

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          const cookies = req?.cookies as Record<string, unknown> | undefined;
          const token = cookies?.access_token;
          return typeof token === 'string' ? token : null;
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    if (!Number.isInteger(payload.sub) || payload.sub <= 0) {
      throw new UnauthorizedException('Usuario no autorizado');
    }

    if (typeof payload.sid !== 'string' || !isUUID(payload.sid, '4')) {
      throw new UnauthorizedException('Sesión no válida');
    }

    const user = await this.userRepository.findOne({
      where: {
        id: payload.sub,
        isActive: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no autorizado');
    }

    if (!Number.isInteger(payload.iat) || payload.iat <= 0) {
      throw new UnauthorizedException('Token no válido');
    }

    if (user.passwordChangedAt && payload.iat < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
      throw new UnauthorizedException('La contraseña ha sido modificada');
    }

    const session = await this.sessionsService.findActiveSession(payload.sid, user.id);

    if (!session) {
      throw new UnauthorizedException('Sesión no válida o expirada');
    }

    return {
      id: user.id,
      role: user.role,
      sessionId: session.id,
    };
  }
}
