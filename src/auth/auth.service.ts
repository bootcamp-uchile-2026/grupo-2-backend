import { randomUUID } from 'node:crypto';
import { SessionsService, SessionCredential } from './sessions.service';
import { SessionClientType } from '../models/user-session.entity';
import { BadRequestException, ConflictException, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UserEntity, UserRole } from '../models/user.entity';
import { CustomerEntity } from '../models/customer.entity';
import { ProducerEntity } from '../models/producer.entity';
import { LoginDto } from '../dto/login.dto';
import { GoogleLoginDto } from '../dto/google-login.dto';
import { createCustomerAccount } from '../customers/customer-registration';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { InvalidCurrentPasswordError } from '../common/errors/invalid-current-password.error';
import { LoginMobileResponseDto } from '../dto/login-response.dto';

@Injectable()
export class AuthService {

  private readonly googleClient = new OAuth2Client();

  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>,

    @InjectRepository(ProducerEntity)
    private readonly producerRepository: Repository<ProducerEntity>,

    private readonly jwtService: JwtService,
    private readonly sessionsService: SessionsService,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService) { }

  async login(dto: LoginDto, clientType: SessionClientType): Promise<LoginMobileResponseDto> {

    const email = dto.email.trim().toLowerCase();

    const user = await this.userRepository.findOne({
      where: { email }});

    if (!user || !user.isActive || !user.passwordHash) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordIsValid = await argon2.verify(
      user.passwordHash,
      dto.password);

    if (!passwordIsValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return this.createAuthenticatedSession(user, clientType, {
      type: 'PASSWORD',
      passwordHash: user.passwordHash,
    });
  }

  async loginGoogle(dto: GoogleLoginDto, clientType: SessionClientType): Promise<LoginMobileResponseDto> {

    const identity = await this.verifyGoogleIdToken(dto.idToken, clientType);

    let user = await this.userRepository.findOne({
      where: { googleSub: identity.sub },
    });

    if (!user) {

      const existingUser = await this.userRepository.findOne({
        where: { email: identity.email },
      });

      if (existingUser) {

        if (!existingUser.isActive || existingUser.role !== UserRole.CUSTOMER) {
          throw new UnauthorizedException('Usuario no autorizado');
        }

        throw new ConflictException('El correo electrónico ya está registrado. Inicie sesión con su correo y contraseña.');
      }

      if (dto.privacyAccepted !== true) {
        throw new BadRequestException('Debe aceptar la política de privacidad.');
      }

      if (!identity.firstName) {
        throw new BadRequestException('El nombre del cliente es obligatorio.');
      }

      const firstName = identity.firstName;

      try {
        user = await this.dataSource.transaction(async manager => {

          const customer = await createCustomerAccount(manager, {
            email: identity.email,
            passwordHash: null,
            googleSub: identity.sub,
            firstName,
            lastName: identity.lastName,
            phone: null,
          });

          return customer.user;
        });

      } catch (error) {

        if ((error as { code?: string }).code !== '23505') {
          throw error;
        }

        user = await this.userRepository.findOne({
          where: { googleSub: identity.sub },
        });

        if (!user) {
          throw new ConflictException('No fue posible registrar la cuenta de Google');
        }
      }
    }

    if (!user.isActive || user.role !== UserRole.CUSTOMER) {
      throw new UnauthorizedException('Usuario no autorizado');
    }

    return this.createAuthenticatedSession(user, clientType, {
      type: 'GOOGLE',
      googleSub: identity.sub,
    });
  }

  private async verifyGoogleIdToken(idToken: string, clientType: SessionClientType) {

    const clientIds = clientType === SessionClientType.WEB
      ? [this.configService.get<string>('GOOGLE_WEB_CLIENT_ID', '').trim()].filter(Boolean)
      : this.configService.get<string>('GOOGLE_MOBILE_CLIENT_IDS', '').split(',').map(id => id.trim()).filter(Boolean);

    if (clientIds.length === 0) {
      throw new ServiceUnavailableException('La autenticación con Google no está configurada');
    }

    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: clientIds,
      });

      const payload = ticket.getPayload();

      if (!payload?.sub || !payload.email || payload.email_verified !== true) {
        throw new UnauthorizedException('Identidad de Google no válida');
      }

      const email = payload.email.trim().toLowerCase();

      if (!email || email.length > 255 || payload.sub.length > 255) {
        throw new UnauthorizedException('Identidad de Google no válida');
      }

      return {
        sub: payload.sub,
        email,
        firstName: payload.given_name?.trim().slice(0, 100) || null,
        lastName: payload.family_name?.trim().slice(0, 100) || null,
      };

    } catch {
      throw new UnauthorizedException('Identidad de Google no válida');
    }
  }

  private async createAuthenticatedSession(user: UserEntity, clientType: SessionClientType, credential: SessionCredential): Promise<LoginMobileResponseDto> {

    let customerId: number | null = null;
    let producerId: number | null = null;

    if (user.role === UserRole.CUSTOMER) {

      const customer = await this.customerRepository.findOne({
        where: {
          userId: user.id,
        },
      });

      if (!customer) {
        throw new UnauthorizedException('Credenciales inválidas');
      }

      customerId = customer.id;
    }

    if (user.role === UserRole.PRODUCER) {

      const producer = await this.producerRepository.findOne({
        where: {
          userId: user.id,
        },
      });

      if (!producer) {
        throw new UnauthorizedException('Credenciales inválidas');
      }

      producerId = producer.id;
    }

    const sessionId = randomUUID();

    const payload = {
      sub: user.id,
      role: user.role,
      sid: sessionId,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const decoded = this.jwtService.decode<{ exp: number }>(accessToken);

    if (!decoded || !Number.isFinite(decoded.exp)) {
      throw new Error('El JWT no contiene una expiración válida');
    }

    await this.sessionsService.createSession(
      sessionId, user.id, clientType, new Date(decoded.exp * 1000), credential,
    );

    return {
      access_token: accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        customerId,
        producerId,
      },
    };
  }
  async changePassword(userId: number, dto: ChangePasswordDto): Promise<void> {

    await this.dataSource.transaction(async manager => {

      const user = await manager.findOne(UserEntity, {
        where: { id: userId, isActive: true },
        lock: { mode: 'pessimistic_write' },
      });

      if (!user) {
        throw new UnauthorizedException('Usuario no autorizado');
      }

      if (!user.passwordHash || !(await argon2.verify(user.passwordHash, dto.currentPassword))) {
        throw new InvalidCurrentPasswordError();
      }

      const passwordHash = await argon2.hash(dto.newPassword, { type: argon2.argon2id });
      const passwordChangedAt = new Date();

      await manager.update(UserEntity, user.id, {
        passwordHash,
        passwordChangedAt,
        updatedAt: passwordChangedAt,
      });

      await this.sessionsService.revokeAllSessions(user.id, manager);
    });
  }

  getTokenMaxAge(token: string): number {

    const decoded = this.jwtService.decode<{ exp: number }>(token);

    if (!decoded || !Number.isFinite(decoded.exp)) {
      throw new Error('El JWT no contiene una expiración válida');
    }

    return Math.max(0, decoded.exp * 1000 - Date.now());
  }

  async logout(userId: number, sessionId: string): Promise<void> {

    await this.sessionsService.revokeSession(sessionId, userId);
  }
}