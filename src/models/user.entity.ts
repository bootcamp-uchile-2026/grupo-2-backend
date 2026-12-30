import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Check, Index } from 'typeorm';
import { FileEntity } from './file.entity';

export enum UserRole {
    CUSTOMER = 'CUSTOMER',
    PRODUCER = 'PRODUCER',
    ADMIN = 'ADMIN',
}

@Entity({ name: 'users' })
@Index('idx_users_profile_file', ['profileFileId'])
@Check('chk_users_auth_credentials', '"password_hash" IS NOT NULL OR "google_sub" IS NOT NULL')
@Check('chk_users_google_role', '"google_sub" IS NULL OR "role" = \'CUSTOMER\'')
export class UserEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ length: 255, unique: true })
    email: string;

    @Column({ name: 'password_hash', type: 'varchar', length: 255, nullable: true })
    passwordHash: string | null;

    @Column({ name: 'google_sub', type: 'varchar', length: 255, unique: true, nullable: true })
    googleSub: string | null;

    @Column({ name: 'password_changed_at', type: 'timestamptz', nullable: true })
    passwordChangedAt: Date | null;

    @Column({ name: 'first_name', length: 100 })
    firstName: string;

    @Column({
        name: 'last_name',
        type: 'varchar',
        length: 100,
        nullable: true,
    })
    lastName: string | null;

    @Column({
        type: 'varchar',
        length: 20,
        nullable: true,
    })
    phone: string | null;

    @Column({
        name: 'profile_file_id',
        type: 'uuid',
        nullable: true,
    })
    profileFileId: string | null;

    @Column({
        type: 'enum',
        enum: UserRole,
        enumName: 'user_role',
    })
    role: UserRole;

    @Column({
        name: 'is_active',
        default: true,
    })
    isActive: boolean;

    @Column({
        name: 'privacy_accepted_at',
        type: 'timestamptz',
    })
    privacyAcceptedAt: Date;

    @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
    lastLoginAt: Date | null;

    @Column({
        name: 'created_at',
        type: 'timestamptz',
        default: () => 'NOW()',
    })
    createdAt: Date;

    @Column({
        name: 'updated_at',
        type: 'timestamptz',
        default: () => 'NOW()',
    })
    updatedAt: Date;

    @ManyToOne(() => FileEntity, {
        nullable: true,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'profile_file_id',
        foreignKeyConstraintName: 'fk_users_profile_file',
    })
    profileFile: FileEntity | null;
}