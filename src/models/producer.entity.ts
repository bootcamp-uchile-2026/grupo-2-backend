import { Entity, PrimaryGeneratedColumn, Column, OneToOne, ManyToOne, JoinColumn, Index } from 'typeorm';
import { UserEntity } from './user.entity';
import { FileEntity } from './file.entity';
import { CategoryEntity } from './category.entity';

@Entity({ name: 'producers' })
@Index('idx_producers_logo_file', ['logoFileId'])
@Index('idx_producers_category', ['categoryId'])
@Index('idx_producers_banner_file', ['bannerFileId'])
export class ProducerEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'user_id', unique: true })
    userId: number;

    @Column({ name: 'category_id', type: 'integer', nullable: true })
    categoryId: number | null;

    @Column({ name: 'instagram_url', type: 'varchar', length: 500, nullable: true })
    instagramUrl: string | null;

    @Column({ name: 'facebook_url', type: 'varchar', length: 500, nullable: true })
    facebookUrl: string | null;

    @Column({ name: 'video_url', type: 'varchar', length: 500, nullable: true })
    videoUrl: string | null;

    @Column({ name: 'video_description', type: 'text', nullable: true })
    videoDescription: string | null;

    @Column({ name: 'short_description', type: 'varchar', length: 300, nullable: true })
    shortDescription: string | null;

    @Column({ name: 'business_name', length: 150 })
    businessName: string;

    @Column({
        type: 'text',
        nullable: true,
    })
    description: string | null;

    @Column({
        name: 'logo_file_id',
        type: 'uuid',
        nullable: true,
    })
    logoFileId: string | null;

    @Column({
        name: 'banner_file_id',
        type: 'uuid',
        nullable: true,
    })
    bannerFileId: string | null;

    @Column({
        type: 'varchar',
        length: 150,
        nullable: true,
    })
    location: string | null;

    @Column({
        name: 'website_url',
        type: 'varchar',
        length: 500,
        nullable: true,
    })
    websiteUrl: string | null;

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

    @Column({ name: 'deleted_at', type: 'timestamptz', nullable: true })
    deletedAt: Date | null;

    @ManyToOne(() => CategoryEntity, {
        nullable: true,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'category_id',
        foreignKeyConstraintName: 'fk_producers_category',
    })
    category: CategoryEntity | null;

    @OneToOne(() => UserEntity, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'user_id',
        foreignKeyConstraintName: 'fk_producers_user',
    })
    user: UserEntity;

    @ManyToOne(() => FileEntity, {
        nullable: true,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'logo_file_id',
        foreignKeyConstraintName: 'fk_producers_logo_file',
    })
    logoFile: FileEntity | null;

    @ManyToOne(() => FileEntity, {
        nullable: true,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'banner_file_id',
        foreignKeyConstraintName: 'fk_producers_banner_file',
    })
    bannerFile: FileEntity | null;
}