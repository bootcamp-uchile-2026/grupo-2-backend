import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { OrderEntity, OrderStatus } from './order.entity';
import { UserEntity } from './user.entity';

@Entity({ name: 'order_status_history' })
@Index('idx_order_status_history_user', ['changedByUserId'])
@Index('idx_order_status_history_order', ['orderId', 'id'])
export class OrderStatusHistoryEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ name: 'order_id' })
    orderId: number;

    @Column({ name: 'previous_status', type: 'enum', enum: OrderStatus, enumName: 'order_status', nullable: true })
    previousStatus: OrderStatus | null;

    @Column({ name: 'new_status', type: 'enum', enum: OrderStatus, enumName: 'order_status' })
    newStatus: OrderStatus;

    @Column({ name: 'changed_by_user_id' })
    changedByUserId: number;

    @Column({ name: 'created_at', type: 'timestamptz', default: () => 'NOW()' })
    createdAt: Date;

    @ManyToOne(() => OrderEntity, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'order_id', foreignKeyConstraintName: 'fk_order_status_history_order' })
    order: OrderEntity;

    @ManyToOne(() => UserEntity, { nullable: false, onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'changed_by_user_id', foreignKeyConstraintName: 'fk_order_status_history_user' })
    changedByUser: UserEntity;
}
