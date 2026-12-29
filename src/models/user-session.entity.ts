import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { UserEntity } from './user.entity';

export enum SessionClientType {
    WEB = 'WEB',
    MOBILE = 'MOBILE',
}

@Entity({ name: 'user_sessions' })
@Index('idx_user_sessions_user_id', ['userId'])
export class UserSessionEntity {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'user_id', type: 'integer' })
    userId: number;

    @Column({ name: 'client_type', type: 'enum', enum: SessionClientType, enumName: 'session_client_type' })
    clientType: SessionClientType;

    @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
    createdAt: Date;

    @Column({ name: 'expires_at', type: 'timestamptz' })
    expiresAt: Date;

    @Column({ name: 'revoked_at', type: 'timestamptz', nullable: true })
    revokedAt: Date | null;

    @ManyToOne(() => UserEntity, { onDelete: 'RESTRICT', nullable: false })
    @JoinColumn({ name: 'user_id', foreignKeyConstraintName: 'fk_user_sessions_user' })
    user: UserEntity;
}
