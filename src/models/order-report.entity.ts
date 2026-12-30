import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index, Unique } from 'typeorm';
import { OrderEntity } from './order.entity';
import { FileEntity } from './file.entity';
import { UserEntity } from './user.entity';

export enum OrderReportReason {
    ORDER_NOT_RECEIVED = 'ORDER_NOT_RECEIVED',
    DAMAGED_PRODUCT = 'DAMAGED_PRODUCT',
    RETURN_REQUEST = 'RETURN_REQUEST',
    OTHER = 'OTHER',
}

export enum OrderReportStatus {
    OPEN = 'OPEN',
    IN_REVIEW = 'IN_REVIEW',
    RESOLVED = 'RESOLVED',
}

@Entity({ name: 'order_reports' })
@Index('idx_order_reports_resolved_by', ['resolvedBy'])
@Index('idx_order_reports_order', ['orderId'])
@Index('idx_order_reports_status', ['status'])
@Unique('uq_order_reports_evidence', ['evidenceFileId'])
export class OrderReportEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'order_id' })
    orderId: number;

    @Column({ type: 'enum', enum: OrderReportReason, enumName: 'order_report_reason' })
    reason: OrderReportReason;

    @Column({ type: 'text', nullable: true })
    description: string | null;

    @Column({ name: 'evidence_file_id', type: 'uuid', nullable: true })
    evidenceFileId: string | null;

    @Column({ type: 'enum', enum: OrderReportStatus, enumName: 'order_report_status', default: OrderReportStatus.OPEN })
    status: OrderReportStatus;

    @Column({ name: 'admin_notes', type: 'text', nullable: true })
    adminNotes: string | null;

    @Column({ name: 'resolved_by', type: 'integer', nullable: true })
    resolvedBy: number | null;

    @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
    createdAt: Date;

    @Column({ name: 'updated_at', type: 'timestamptz', default: () => 'NOW()' })
    updatedAt: Date;

    @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true })
    resolvedAt: Date | null;

    @ManyToOne(() => OrderEntity, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'order_id', foreignKeyConstraintName: 'fk_order_reports_order' })
    order: OrderEntity;

    @ManyToOne(() => FileEntity, { nullable: true, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'evidence_file_id', foreignKeyConstraintName: 'fk_order_reports_evidence' })
    evidence: FileEntity | null;

    @ManyToOne(() => UserEntity, { nullable: true, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'resolved_by', foreignKeyConstraintName: 'fk_order_reports_resolved_by' })
    resolvedByUser: UserEntity | null;
}
