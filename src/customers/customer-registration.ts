import { EntityManager } from 'typeorm';
import { UserEntity, UserRole } from '../models/user.entity';
import { CustomerEntity } from '../models/customer.entity';
import { CartEntity } from '../models/cart.entity';
import { GreenPointMovementEntity, GreenPointMovementType } from '../models/green-point-movement.entity';

export interface CustomerRegistrationData {
    email: string;
    passwordHash: string | null;
    googleSub: string | null;
    firstName: string;
    lastName: string | null;
    phone: string | null;
}

export async function createCustomerAccount(manager: EntityManager, data: CustomerRegistrationData): Promise<CustomerEntity> {

    const user = manager.create(UserEntity, {
        ...data,
        profileFileId: null,
        role: UserRole.CUSTOMER,
        isActive: true,
        privacyAcceptedAt: new Date(),
    });

    const savedUser = await manager.save(user);

    const customer = manager.create(CustomerEntity, {
        userId: savedUser.id,
    });

    const savedCustomer = await manager.save(customer);

    const cart = manager.create(CartEntity, {
        customerId: savedCustomer.id,
    });

    await manager.save(cart);

    const welcomeMovement = manager.create(GreenPointMovementEntity, {
        customerId: savedCustomer.id,
        type: GreenPointMovementType.WELCOME,
        points: 80,
        orderId: null,
        returnId: null,
        reviewId: null,
        description: 'Puntos verdes de bienvenida',
    });

    await manager.save(welcomeMovement);

    savedCustomer.user = savedUser;

    return savedCustomer;
}
