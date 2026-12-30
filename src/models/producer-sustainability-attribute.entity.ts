import { Entity, PrimaryColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ProducerEntity } from './producer.entity';
import { SustainabilityAttributeEntity } from './sustainability-attribute.entity';

@Entity({ name: 'producer_sustainability_attributes' })
@Index('idx_producer_sustainability_attribute', ['sustainabilityAttributeId'])
export class ProducerSustainabilityAttributeEntity {

    @PrimaryColumn({ name: 'producer_id', type: 'integer' })
    producerId: number;

    @PrimaryColumn({ name: 'sustainability_attribute_id', type: 'integer' })
    sustainabilityAttributeId: number;

    @ManyToOne(() => ProducerEntity, {
        nullable: false,
        onDelete: 'CASCADE',
    })
    @JoinColumn({
        name: 'producer_id',
        foreignKeyConstraintName: 'fk_producer_sustainability_producer',
    })
    producer: ProducerEntity;

    @ManyToOne(() => SustainabilityAttributeEntity, {
        nullable: false,
        onDelete: 'CASCADE',
    })
    @JoinColumn({
        name: 'sustainability_attribute_id',
        foreignKeyConstraintName: 'fk_producer_sustainability_attribute',
    })
    sustainabilityAttribute: SustainabilityAttributeEntity;
}
