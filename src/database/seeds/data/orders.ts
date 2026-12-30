export const demoOrders = [
    { customerId: 1, productName: 'Polerón Route', quantity: 1, status: 'DELIVERED', paymentMethod: 'WEBPAY', daysAgo: 20 },
    { customerId: 1, productName: 'Polera Trip', quantity: 2, status: 'DELIVERED', paymentMethod: 'PAYPAL', daysAgo: 15 },
    { customerId: 1, productName: 'Cala Blanca', quantity: 1, status: 'SHIPPED', paymentMethod: 'WEBPAY', daysAgo: 4 },
    { customerId: 1, productName: 'Serum Ácido Hialurónico', quantity: 1, status: 'PREPARING', paymentMethod: 'WEBPAY', daysAgo: 2 },
    { customerId: 1, productName: 'Tazón Pez', quantity: 1, status: 'CONFIRMED', paymentMethod: 'WEBPAY', daysAgo: 1 },
    { customerId: 2, productName: 'Limpiador Multiuso', quantity: 2, status: 'DELIVERED', paymentMethod: 'PAYPAL', daysAgo: 18 },
    { customerId: 2, productName: 'Huevos de Campo', quantity: 1, status: 'READY_TO_SHIP', paymentMethod: 'WEBPAY', daysAgo: 3 },
    { customerId: 3, productName: 'Vela Aromática de Lavanda', quantity: 1, status: 'DELIVERED', paymentMethod: 'WEBPAY', daysAgo: 12 },
    { customerId: 3, productName: 'Juguete Pato', quantity: 1, status: 'CANCELLED', paymentMethod: 'WEBPAY', daysAgo: 8 },
    { customerId: 4, productName: 'Detergente Sustentable', quantity: 1, status: 'DELIVERED', paymentMethod: 'WEBPAY', daysAgo: 10 },
    { customerId: 5, productName: 'Colgante Flor de Nacimiento', quantity: 1, status: 'CONFIRMED', paymentMethod: 'PAYPAL', daysAgo: 0 },
] as const;
