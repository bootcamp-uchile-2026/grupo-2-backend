import type { DemoProduct } from '../seed-products';

export const products: DemoProduct[] = [
    {
        name: 'Polerón Route',
        producerId: 1,
        categoryId: 6,
        description: 'Polerón de algodón reciclado con estampado The Scenic Route.',
        price: 25870,
        offerPrice: 18109,
        co2Avoided: 2.4,
        isFeatured: true,
        productionProcess: 'Elaboración textil con fibras recicladas, estampado y terminaciones confeccionadas con materiales recuperados.',
        materials: [
            'Algodón reciclado',
            'Pigmentos naturales',
            'Hilo de poliéster reciclado',
            'Etiqueta de papel reciclado',
        ],
        sustainabilityAttributes: [3, 11],
        images: [
            'ropa-y-accesorios/poleron-route/imagen-01.png',
            'ropa-y-accesorios/poleron-route/imagen-02.png',
            'ropa-y-accesorios/poleron-route/imagen-03.webp',
            'ropa-y-accesorios/poleron-route/imagen-04.webp',
            'ropa-y-accesorios/poleron-route/imagen-05.webp',
            'ropa-y-accesorios/poleron-route/imagen-06.webp',
            'ropa-y-accesorios/poleron-route/imagen-07.webp',
        ],
        variants: [
            { size: 'XS', color: 'Rojo', stock: 5 },
            { size: 'S', color: 'Rojo', stock: 10 },
            { size: 'M', color: 'Rojo', stock: 15 },
            { size: 'L', color: 'Rojo', stock: 10 },
            { size: 'XL', color: 'Rojo', stock: 5 },
        ],
    },
];

function demoProduct(
    producerId: number,
    categoryId: number,
    name: string,
    price: number,
    co2Avoided: number,
    description: string,
    images: string[],
    extra: Partial<DemoProduct> = {},
): DemoProduct {
    return {
        producerId,
        categoryId,
        name,
        price,
        co2Avoided,
        description,
        images,
        variants: [{ stock: 20 }],
        ...extra,
    };
}

products.push(
    // Origen Textil
    demoProduct(1, 6, 'Polera Trip', 18990, 1.8,
        'Polera confeccionada con fibras textiles recicladas.',
        [
            'ropa-y-accesorios/polera-trip/imagen-01.png',
            'ropa-y-accesorios/polera-trip/imagen-02.png',
            'ropa-y-accesorios/polera-trip/imagen-03.jpg',
            'ropa-y-accesorios/polera-trip/imagen-04.jpg',
            'ropa-y-accesorios/polera-trip/imagen-05.jpg',
            'ropa-y-accesorios/polera-trip/imagen-06.jpg',
            'ropa-y-accesorios/polera-trip/imagen-07.jpg',
        ], {
            isFeatured: true,
            materials: ['Algodón reciclado'],
            sustainabilityAttributes: [3, 11],
            variants: ['XS', 'S', 'M', 'L', 'XL'].map(size => ({
                size, stock: 10,
            })),
        }),

    // Piel Nativa
    demoProduct(3, 2, 'Cepillo de Bambú', 3990, 0.8,
        'Cepillo de uso personal elaborado con bambú.',
        ['cuidado-personal/brush.png'], {
            materials: ['Bambú'],
            sustainabilityAttributes: [5, 8],
        }),

    demoProduct(3, 2, 'Sérum Facial', 12990, 1.2,
        'Sérum para la rutina de cuidado facial.',
        ['cuidado-personal/serum.png'], {
            isFeatured: true,
            details: { volume_ml: 30 },
        }),

    demoProduct(3, 2, 'Bálsamo Natural', 5990, 0.5,
        'Bálsamo para el cuidado personal.',
        ['cuidado-personal/bálsamo.png']),

    // Huerta Viva
    demoProduct(5, 3, 'Cala', 8990, 1.5,
        'Planta ornamental para espacios verdes.',
        ['huerto-y-jardineria/cala.png'], {
            details: { usage_type: 'Ornamental' },
            isFeatured: true,
        }),

    demoProduct(5, 3, 'Hortensia', 11990, 1.8,
        'Planta ornamental para jardín.',
        ['huerto-y-jardineria/hortensia.png'], {
            details: { usage_type: 'Exterior' },
        }),

    demoProduct(5, 3, 'Sansevieria', 9990, 1.4,
        'Planta ornamental de interior.',
        ['huerto-y-jardineria/—Pngtree—snake plant in ceramic pot_14626977.png'], {
            details: { usage_type: 'Interior' },
        }),

    // Savia y Aromas
    demoProduct(6, 5, 'Vela Aromática', 8990, 1.1,
        'Vela decorativa para ambientar espacios.',
        [
            'aromas-y-bienestar/candle 1.png',
            'aromas-y-bienestar/candle 2.png',
            'aromas-y-bienestar/candle 3.png',
        ], {
            isFeatured: true,
            details: { format: 'Vela' },
        }),

    demoProduct(6, 5, 'Incienso', 3990, 0.4,
        'Incienso para aromatizar ambientes.',
        ['aromas-y-bienestar/incienso.png'], {
            details: { format: 'Varillas' },
        }),

    // La Despensa
    demoProduct(4, 1, 'Huevos de Campo', 4990, 0.9,
        'Huevos para consumo doméstico.',
        ['alimentos/eggs.png'], {
            details: { allergens: 'Huevo' },
        }),

    demoProduct(4, 1, 'Oatlove', 4990, 0.7,
        'Producto alimenticio a base de avena.',
        [
            'alimentos/Oatlove/Diseño sin título (4).png',
            'alimentos/Oatlove/Diseño sin título (5).png',
            'alimentos/Oatlove/Diseño sin título (6).png',
        ], {
            details: { allergens: 'Avena' },
        }),

    // Patitas Verdes
    demoProduct(7, 7, 'Juguete para Mascotas', 5990, 0.8,
        'Juguete para la entretención de mascotas.',
        ['mascotas/juguete mascota 1.png']),

    // Manos de Tierra
    demoProduct(8, 8, 'Taza Pez', 12990, 1.3,
        'Taza artesanal con diseño de pez.',
        ['decoracion-y-artesanias/taza pez.png'], {
            materials: ['Cerámica'],
            isFeatured: true,
        }),

    demoProduct(8, 8, 'Collar Artesanal', 9990, 0.8,
        'Collar de elaboración artesanal.',
        ['decoracion-y-artesanias/collar.png']),

    demoProduct(8, 8, 'Cuaderno Artesanal', 6990, 0.9,
        'Cuaderno de elaboración artesanal.',
        ['decoracion-y-artesanias/notebook.png']),
);

products.push(
    // Casa Viva
    demoProduct(2, 4, 'Limpiador Multiuso', 5990, 1.2,
        'Limpiador para superficies de uso doméstico.',
        [
            'limpieza-del-hogar/Diseño sin título (1).png',
            'limpieza-del-hogar/edb302d740cf97a1bbad7709da050a1b.jpg',
        ], {
            isFeatured: true,
            details: { volume_ml: 500, application_surface: 'Superficies lavables' },
        }),

    demoProduct(2, 4, 'Detergente Sustentable', 8990, 2.1,
        'Detergente líquido para el lavado de ropa.',
        ['limpieza-del-hogar/dd9a57acc73c059960a3e00ce32e4172.jpg'], {
            details: { volume_ml: 1000, application_surface: 'Textiles' },
            offerPrice: 7490,
        }),

    // La Despensa
    demoProduct(4, 1, 'Mermelada Artesanal', 4990, 0.6,
        'Mermelada de elaboración artesanal.',
        ['alimentos/Diseño sin título (2).png']),

    demoProduct(4, 1, 'Miel de Ulmo', 7990, 0.8,
        'Miel para acompañar alimentos y preparaciones.',
        ['alimentos/Diseño sin título (3).png']),

    demoProduct(4, 1, 'Miel Natural', 6990, 0.7,
        'Miel presentada en un frasco de vidrio.',
        ['alimentos/Diseño sin título.png'], {
            materials: ['Vidrio'],
        }),

    demoProduct(4, 1, 'Té Natural', 5990, 0.5,
        'Producto para la preparación de infusiones.',
        ['alimentos/64337876206ab00de342f67f8def136e.jpg - Edited.png']),

    demoProduct(4, 1, 'Café Artesanal', 9990, 1.1,
        'Café para preparar bebidas calientes.',
        ['alimentos/ef67bc8bd6975c6c7c96f960b775c886.jpg - Edited.png'], {
            isFeatured: true,
        }),

    // Huerta Viva
    demoProduct(5, 3, 'Set de Semillas', 4990, 0.9,
        'Selección de semillas para el cultivo doméstico.',
        ['huerto-y-jardineria/Diseño sin título (3).png'], {
            details: { usage_type: 'Cultivo doméstico' },
        }),

    // Patitas Verdes
    demoProduct(7, 7, 'Juguete Interactivo para Gatos', 4990, 0.6,
        'Juguete con vara para estimular la actividad de los gatos.',
        ['mascotas/gato.png'], {
            details: { pet_type: 'Gato' },
            isFeatured: true,
        }),

    // Manos de Tierra
    demoProduct(8, 8, 'Taza de Cerámica Artesanal', 10990, 1.1,
        'Taza de cerámica con decoración artesanal.',
        ['decoracion-y-artesanias/766c97400531006dc6e55c012d3eeabe.jpg - Edited.png'], {
            materials: ['Cerámica'],
        }),

    demoProduct(8, 8, 'Bolsa Reutilizable para Pan', 8990, 1.3,
        'Bolsa reutilizable para transportar y guardar pan.',
        ['decoracion-y-artesanias/bread.png'], {
            materials: ['Tela'],
            sustainabilityAttributes: [4],
        }),

    // Origen Textil
    demoProduct(1, 6, 'Bufanda Escocesa', 11990, 1.2,
        'Bufanda con diseño de cuadros.',
        ['ropa-y-accesorios/1.png']),

    demoProduct(1, 6, 'Bufanda Beige', 11990, 1.2,
        'Bufanda de tonalidad clara.',
        ['ropa-y-accesorios/2.png']),

    demoProduct(1, 6, 'Polerón Verde Estampado', 24990, 2.2,
        'Polerón verde con diseño gráfico.',
        ['ropa-y-accesorios/3.png'], {
            variants: ['S', 'M', 'L', 'XL'].map(size => ({ size, color: 'Verde', stock: 8 })),
        }),

    demoProduct(1, 6, 'Polerón Azul Estampado', 24990, 2.2,
        'Polerón azul con estampado decorativo.',
        ['ropa-y-accesorios/Mejorar Calidad de Imagen (2).png'], {
            variants: ['S', 'M', 'L', 'XL'].map(size => ({ size, color: 'Azul', stock: 8 })),
        }),

    demoProduct(1, 6, 'Polera Azul Estampada', 16990, 1.5,
        'Polera azul con diseño gráfico.',
        ['ropa-y-accesorios/6e12bbbbad4d68ea5cba5a5f720019e7.jpg - Edited.png'], {
            variants: ['S', 'M', 'L', 'XL'].map(size => ({ size, color: 'Azul', stock: 10 })),
        }),

    demoProduct(1, 6, 'Jeans Azul Estampado', 29990, 2.8,
        'Pantalón de mezclilla con estampados decorativos.',
        ['ropa-y-accesorios/18cec09da21e2239bad147ce0ec03dec.jpg - Edited.png'], {
            variants: ['36', '38', '40', '42'].map(size => ({ size, color: 'Azul', stock: 6 })),
        }),

    demoProduct(1, 6, 'Jeans Celeste Estampado', 29990, 2.8,
        'Pantalón de mezclilla clara con detalles decorativos.',
        ['ropa-y-accesorios/a0c2f35043c06b03e1c7f9b4f9f2be39.jpg - Edited.png'], {
            variants: ['36', '38', '40', '42'].map(size => ({ size, color: 'Celeste', stock: 6 })),
        }),

    demoProduct(1, 6, 'Bolso Tote Estampado', 9990, 1.4,
        'Bolso de tela reutilizable con diseño estampado.',
        ['ropa-y-accesorios/f19b311f1c1a70447e169f757f96fbcc.jpg - Edited.png'], {
            materials: ['Tela'],
            sustainabilityAttributes: [4],
        }),

    demoProduct(1, 6, 'Polera Negra Estampada', 16990, 1.5,
        'Polera negra con ilustraciones estampadas.',
        ['ropa-y-accesorios/shirt.png'], {
            variants: ['S', 'M', 'L', 'XL'].map(size => ({ size, color: 'Negro', stock: 10 })),
        }),
);

// Separar velas por aroma
const candleIndex = products.findIndex(product => product.name === 'Vela Aromática');

products.splice(
    candleIndex, 1,
    ...[
        { fragrance: 'Lavanda', image: 'candle 1.png' },
        { fragrance: 'Vainilla', image: 'candle 2.png' },
        { fragrance: 'Canela', image: 'candle 3.png' },
    ].map(candle => demoProduct(
        6, 5, `Vela Aromática de ${candle.fragrance}`, 8990, 1.1,
        `Vela aromática con fragancia de ${candle.fragrance.toLowerCase()}.`,
        [`aromas-y-bienestar/${candle.image}`], {
            isFeatured: candle.fragrance === 'Lavanda',
            details: { fragrance: candle.fragrance, format: 'Vela' },
        },
    )),
);

// Ajustes comerciales según las pantallas de Figma
function updateDemoProduct(name: string, changes: Partial<DemoProduct>): void {
    const product = products.find(item => item.name === name);

    if (!product) {
        throw new Error(`Producto de demostración inexistente: ${name}`);
    }

    Object.assign(product, changes);
}

updateDemoProduct('Sérum Facial', {
    name: 'Serum Ácido Hialurónico',
    price: 12690,
    co2Avoided: 1.1,
    sustainabilityAttributes: [6, 2],
    details: { volume_ml: 30 },
});

updateDemoProduct('Sansevieria', {
    name: 'Lengua de suegra',
    price: 12870,
    isFeatured: true,
    sustainabilityAttributes: [6, 11],
});

updateDemoProduct('Hortensia', {
    name: 'Hortensia L',
    price: 19990,
    offerPrice: 15990,
    isFeatured: true,
});

updateDemoProduct('Cala', {
    name: 'Cala Blanca',
    price: 21990,
    offerPrice: 14290,
    isFeatured: true,
});

updateDemoProduct('Miel de Ulmo', {
    name: 'Miel de Ulmo Artesanal',
    price: 6291,
    variants: [{ stock: 19 }],
});

updateDemoProduct('Mermelada Artesanal', {
    name: 'Mermelada Maqui/Murtilla',
    price: 5490,
    variants: [{ stock: 14 }],
});

updateDemoProduct('Oatlove', {
    price: 5391,
    variants: [{ stock: 5 }],
});

updateDemoProduct('Taza Pez', {
    name: 'Tazón Pez',
    price: 11880,
});

updateDemoProduct('Juguete para Mascotas', {
    name: 'Juguete Pato',
});

updateDemoProduct('Bolso Tote Estampado', {
    name: 'Tote Bag Local',
});

updateDemoProduct('Polerón Azul Estampado', {
    name: 'Polerón Azul',
});

updateDemoProduct('Bálsamo Natural', {
    name: 'Bálsamo Labial Cacao y Menta 12g',
    price: 6990,
});

updateDemoProduct('Collar Artesanal', {
    name: 'Colgante Flor de Nacimiento',
});

updateDemoProduct('Bolsa Reutilizable para Pan', {
    name: 'Bolsa de tela para pan',
    price: 12890,
});

updateDemoProduct('Bufanda Beige', {
    name: 'Bufanda Ice',
    price: 18570,
});

updateDemoProduct('Juguete Interactivo para Gatos', {
    name: 'Vara juguete para gatos',
});

updateDemoProduct('Cepillo de Bambú', {
    name: 'Cepillo de dientes Bambú x4',
});

updateDemoProduct('Mermelada Maqui/Murtilla', {
    publicationStatus: 'DRAFT',
});

updateDemoProduct('Oatlove', {
    publicationStatus: 'DRAFT',
});

updateDemoProduct('Taza de Cerámica Artesanal', {
    name: 'Tazón Forest',
    price: 9990,
});

updateDemoProduct('Jeans Celeste Estampado', {
    name: 'Jeans Roses',
});

updateDemoProduct('Vela Aromática de Vainilla', {
    name: 'Vela Vainilla',
    price: 9870,
});

updateDemoProduct('Vela Aromática de Canela', {
    name: 'Vela Canela',
    price: 9870,
});

updateDemoProduct('Polerón Azul', {
    price: 16140,
});

updateDemoProduct('Bufanda Escocesa', {
    publicationStatus: 'UNPUBLISHED',
});

updateDemoProduct('Set de Semillas', {
    variants: [{ stock: 0 }],
});

updateDemoProduct('Bufanda Ice', {
    publicationStatus: 'ARCHIVED',
    variants: [{ stock: 0 }],
    isFeatured: false,
});
