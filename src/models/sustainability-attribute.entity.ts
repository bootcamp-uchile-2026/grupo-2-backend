import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum SustainabilityClassification {
    ENVIRONMENTAL = 'ENVIRONMENTAL',
    COMPOSITION = 'COMPOSITION',
    ETHICAL = 'ETHICAL',
}

@Entity({ name: 'sustainability_attributes' })
export class SustainabilityAttributeEntity {

    @PrimaryGeneratedColumn('identity')
    id: number;

    @Column({ length: 100, unique: true })
    name: string;

    @Column({
        type: 'text',
        nullable: true,
    })
    description: string | null;

    @Column({
        type: 'enum',
        enum: SustainabilityClassification,
        enumName: 'sustainability_classification_enum',
    })
    classification: SustainabilityClassification;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;
}