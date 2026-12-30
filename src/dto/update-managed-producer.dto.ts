import { PickType } from '@nestjs/swagger';
import { UpdateProducerDto } from './update-producer.dto';

export class UpdateManagedProducerDto extends PickType(UpdateProducerDto, [
    'firstName',
    'lastName',
    'email',
    'phone',
    'businessName',
    'categoryId',
] as const) {}
