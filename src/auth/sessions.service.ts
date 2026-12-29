import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, IsNull, MoreThan, Repository } from 'typeorm';
import { UserEntity } from '../models/user.entity';
import { UserSessionEntity, SessionClientType } from '../models/user-session.entity';

@Injectable()
export class SessionsService {

    constructor(
        @InjectRepository(UserSessionEntity)
        private readonly sessionRepository: Repository<UserSessionEntity>,
        private readonly dataSource: DataSource,
    ) { }

    async createSession(sessionId: string, userId: number, clientType: SessionClientType, expiresAt: Date, passwordHash: string): Promise<UserSessionEntity> {

        return this.dataSource.transaction(async manager => {

            const user = await manager.findOne(UserEntity, {
                where: { id: userId, isActive: true },
                lock: { mode: 'pessimistic_write' },
            });

            if (!user || user.passwordHash !== passwordHash) {
                throw new UnauthorizedException('Usuario no autorizado');
            }

            const session = manager.create(UserSessionEntity, {
                id: sessionId,
                userId,
                clientType,
                expiresAt,
                revokedAt: null,
            });

            const savedSession = await manager.save(session);

            await manager.update(UserEntity, userId, {
                lastLoginAt: new Date(),
            });

            return savedSession;
        });
    }

    async findActiveSession(sessionId: string, userId: number): Promise<UserSessionEntity | null> {

        return this.sessionRepository.findOne({
            where: {
                id: sessionId,
                userId,
                revokedAt: IsNull(),
                expiresAt: MoreThan(new Date()),
            },
        });
    }

    async revokeSession(sessionId: string, userId: number): Promise<void> {

        await this.sessionRepository.update(
            { id: sessionId, userId, revokedAt: IsNull() },
            { revokedAt: new Date() },
        );
    }

    async revokeAllSessions(userId: number, manager?: EntityManager): Promise<void> {

        const repository = manager ? manager.getRepository(UserSessionEntity) : this.sessionRepository;

        await repository.update(
            { userId, revokedAt: IsNull() },
            { revokedAt: new Date() },
        );
    }
}
