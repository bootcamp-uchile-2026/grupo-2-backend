import { EntityManager } from 'typeorm';
import { customers, customerAddresses } from './data/customers';
import { demoOrders } from './data/orders';
import { demoFavorites, demoReviews } from './data/customer-interactions';
import { demoArticles } from './data/articles';

interface SeedIdRow {
  id: number;
}

interface SeedAddressRow {
  id: number;
  user_id: number;
  email: string;
  recipient_name: string;
  recipient_phone: string;
  street: string;
  street_number: string;
  commune: string;
  region: string;
}

interface SeedProductRow {
  id: number;
  variant_id: number;
  category_id: number;
  category_name: string;
  name: string;
  description: string;
  price: number;
  offer_price: number | null;
  offer_start_at: Date | null;
  offer_end_at: Date | null;
  co2_avoided: string | number;
  stock: number;
  size: string | null;
  color: string | null;
  image_id: string | null;
  materials: string[];
}

interface SeedPurchaseRow {
  product_id: number;
  delivered_at: Date;
}

interface SeedReturnItemRow {
  id: number;
  order_id: number;
  product_id: number;
  product_variant_id: number;
  customer_id: number;
  delivered_at: Date;
  green_point_discount: number;
  quantity: number;
  unit_price: number;
  unit_green_points: number;
}

interface SeedReportOrderRow {
  id: number;
  updated_at: Date;
}

export async function seedTransactions(manager: EntityManager): Promise<void> {
  // Fecha de origen de los datos de demostracion
  for (const table of ['users', 'producers', 'products', 'product_variants']) {
    await manager.query(`
            UPDATE ${table}
            SET created_at = NOW() - INTERVAL '60 days',
                updated_at = NOW() - INTERVAL '60 days'
        `);
  }

  await manager.query(`
        UPDATE users
        SET privacy_accepted_at = created_at
    `);

  await manager.query(`
        UPDATE customers SET created_at = NOW() - INTERVAL '60 days'
    `);

  await manager.query(`
        UPDATE carts
        SET created_at = NOW() - INTERVAL '60 days',
            updated_at = NOW() - INTERVAL '60 days'
    `);

  await manager.query(`
        UPDATE green_point_movements
        SET created_at = NOW() - INTERVAL '60 days'
        WHERE type = 'WELCOME'
    `);

  // Direcciones
  for (const address of customerAddresses) {
    const customer = customers.find((c) => c.id === address.customerId);

    if (!customer) throw new Error('Cliente inexistente.');

    await manager.query(
      `
            INSERT INTO addresses (
                customer_id, label, recipient_name, recipient_phone,
                street, street_number, commune, region, is_default, created_at, updated_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9,
                NOW() - INTERVAL '55 days',
                NOW() - INTERVAL '55 days')
        `,
      [
        address.customerId,
        address.label,
        `${customer.firstName} ${customer.lastName}`,
        '+56900000000',
        address.street,
        address.streetNumber,
        address.commune,
        address.region,
        address.label === 'Casa',
      ],
    );
  }

  const [admin] = await manager.query<SeedIdRow[]>(`
        SELECT id FROM users WHERE role = 'ADMIN' ORDER BY id LIMIT 1
    `);

  const timeline = ['CONFIRMED', 'PREPARING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED'];

  // Pedidos
  for (const demo of demoOrders) {
    const [address] = await manager.query<SeedAddressRow[]>(
      `
            SELECT a.*, u.email, u.id AS user_id
            FROM addresses a
            JOIN customers c ON c.id = a.customer_id
            JOIN users u ON u.id = c.user_id
            WHERE a.customer_id = $1 AND a.is_default = TRUE
        `,
      [demo.customerId],
    );

    const [product] = await manager.query<SeedProductRow[]>(
      `
            SELECT p.*, c.name AS category_name,
                v.id AS variant_id, v.size, v.color, v.stock,
                pi.file_id AS image_id,
                ARRAY(
                    SELECT pm.name FROM product_materials pm
                    WHERE pm.product_id = p.id
                    ORDER BY pm.display_order
                ) AS materials
            FROM products p
            JOIN categories c ON c.id = p.category_id
            JOIN product_variants v ON v.product_id = p.id
            LEFT JOIN product_images pi
                ON pi.product_id = p.id AND pi.is_primary = TRUE
            WHERE p.name = $1 AND v.is_active = TRUE
            ORDER BY v.id LIMIT 1
        `,
      [demo.productName],
    );

    if (!product || !address || product.stock < demo.quantity) {
      throw new Error(`Pedido inconsistente: ${demo.productName}`);
    }

    const createdAt = new Date(Date.now() - demo.daysAgo * 86400000 - 3600000);
    const statusIndex = timeline.indexOf(demo.status);
    const cancelled = demo.status === 'CANCELLED';

    if (!cancelled && statusIndex < 0) {
      throw new Error('Estado de pedido invalido.');
    }

    const dateAt = (step: number) => new Date(createdAt.getTime() + step * 600000);

    const shippedAt = statusIndex >= 3 ? dateAt(3) : null;
    const deliveredAt = statusIndex >= 4 ? dateAt(4) : null;
    const cancelledAt = cancelled ? dateAt(1) : null;

    const originalPrice = Number(product.price);

    const offerValid =
      product.offer_price !== null &&
      product.offer_start_at !== null &&
      product.offer_end_at !== null &&
      new Date(product.offer_start_at) <= createdAt &&
      new Date(product.offer_end_at) >= createdAt;

    const unitPrice = offerValid ? Number(product.offer_price) : originalPrice;

    const unitPoints = Math.floor(Math.round(Number(product.co2_avoided) * 10000) / 100);

    const [order] = await manager.query<SeedIdRow[]>(
      `
            INSERT INTO orders (
                customer_id, address_id, status, payment_method,
                delivery_method, payment_status, shipping_cost,
                shipping_recipient_name, customer_email,
                shipping_recipient_phone, shipping_street,
                shipping_street_number, shipping_commune,
                shipping_region, shipping_carrier, tracking_number,
                created_at, confirmed_at, shipped_at,
                delivered_at, cancelled_at, updated_at
            )
            VALUES (
                $1, $2, $3, $4, 'HOME_DELIVERY', $5, 2990,
                $6, $7, $8, $9, $10, $11, $12, $13, $14,
                $15, $15, $16, $17, $18, $19
            )
            RETURNING id
        `,
      [
        demo.customerId,
        address.id,
        demo.status,
        demo.paymentMethod,
        cancelled ? 'REFUNDED' : 'PAID',
        address.recipient_name,
        address.email,
        address.recipient_phone,
        address.street,
        address.street_number,
        address.commune,
        address.region,
        shippedAt ? 'Despacho de demostración' : null,
        shippedAt ? `DEMO-${demo.customerId}-${demo.daysAgo}` : null,
        createdAt,
        shippedAt,
        deliveredAt,
        cancelledAt,
        cancelled ? dateAt(1) : dateAt(statusIndex),
      ],
    );

    // Snapshot de detalles especializados
    const detailTables: Record<number, string> = {
      1: 'food_details',
      2: 'personal_care_details',
      3: 'garden_details',
      4: 'home_cleaning_details',
      5: 'wellness_details',
      7: 'pet_details',
      8: 'craft_details',
    };

    let details: Record<string, unknown> | null = null;
    const detailTable = detailTables[product.category_id];

    if (detailTable) {
      const [row] = await manager.query<{ details: Record<string, unknown> }[]>(
        `
                SELECT to_jsonb(d) - 'product_id' AS details
                FROM ${detailTable} d WHERE product_id = $1
            `,
        [product.id],
      );

      if (row) {
        details = Object.fromEntries(
          Object.entries(row.details).map(([key, value]) => [
            key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase()),
            value,
          ]),
        );
      }
    }

    await manager.query(
      `
            INSERT INTO order_items (
                order_id, product_id, product_variant_id,
                product_name, product_description, primary_image_file_id,
                product_category_name, product_details,
                product_size, product_color, product_materials,
                quantity, unit_price, original_unit_price,
                unit_co2_avoided, unit_green_points, green_point_discount
            )
            VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8::jsonb,
                $9, $10, $11, $12, $13, $14, $15, $16, 0
            )
        `,
      [
        order.id,
        product.id,
        product.variant_id,
        product.name,
        product.description,
        product.image_id,
        product.category_name,
        details ? JSON.stringify(details) : null,
        product.size,
        product.color,
        product.materials,
        demo.quantity,
        unitPrice,
        originalPrice,
        product.co2_avoided,
        unitPoints,
      ],
    );

    // Historial de estados
    const statuses = cancelled ? ['CONFIRMED', 'CANCELLED'] : timeline.slice(0, statusIndex + 1);

    for (const [index, status] of statuses.entries()) {
      await manager.query(
        `
                INSERT INTO order_status_history (
                    order_id, previous_status, new_status,
                    changed_by_user_id, created_at
                )
                VALUES ($1, $2, $3, $4, $5)
            `,
        [
          order.id,
          index === 0 ? null : statuses[index - 1],
          status,
          index === 0 || cancelled ? address.user_id : admin.id,
          dateAt(index),
        ],
      );
    }

    // Los pedidos cancelados no mantienen stock descontado
    if (!cancelled) {
      await manager.query(
        `
                UPDATE product_variants SET stock = stock - $1
                WHERE id = $2
            `,
        [demo.quantity, product.variant_id],
      );
    }

    // Los puntos de compra se acreditan al entregar el pedido
    if (demo.status === 'DELIVERED' && unitPoints > 0) {
      await manager.query(
        `
                INSERT INTO green_point_movements (
                    customer_id, type, points, order_id,
                    description, created_at
                )
                VALUES ($1, 'PURCHASE', $2, $3, $4, $5)
            `,
        [demo.customerId, unitPoints * demo.quantity, order.id, 'Puntos por compra entregada', deliveredAt],
      );
    }
  }

  // Favoritos
  for (const favorite of demoFavorites) {
    await manager.query(
      `
            INSERT INTO favorites (customer_id, product_id)
            SELECT $1, id FROM products WHERE name = $2
        `,
      [favorite.customerId, favorite.productName],
    );
  }

  // Valoraciones de compras entregadas
  for (const review of demoReviews) {
    const [purchase] = await manager.query<SeedPurchaseRow[]>(
      `
            SELECT oi.product_id, o.delivered_at
            FROM order_items oi
            JOIN orders o ON o.id = oi.order_id
            WHERE o.customer_id = $1
                AND oi.product_name = $2
                AND o.status = 'DELIVERED'
            ORDER BY o.delivered_at DESC LIMIT 1
        `,
      [review.customerId, review.productName],
    );

    if (!purchase) throw new Error('Valoracion sin compra entregada.');

    const reviewedAt = new Date(new Date(purchase.delivered_at).getTime() + 600000);

    const [saved] = await manager.query<SeedIdRow[]>(
      `
            INSERT INTO reviews (
                customer_id, product_id, rating, comment,
                created_at, updated_at
            )
            VALUES ($1, $2, $3, $4, $5, $5)
            RETURNING id
        `,
      [review.customerId, purchase.product_id, review.rating, review.comment, reviewedAt],
    );

    await manager.query(
      `
            INSERT INTO green_point_movements (
                customer_id, type, points, review_id,
                description, created_at
            )
            VALUES ($1, 'REVIEW', 5, $2, $3, $4)
        `,
      [review.customerId, saved.id, 'Puntos por valoración', reviewedAt],
    );
  }

  // Carrito de Maria
  for (const name of ['Polerón Route', 'Serum Ácido Hialurónico']) {
    await manager.query(
      `
            INSERT INTO cart_items (
                cart_id, product_id, product_variant_id, quantity
            )
            SELECT c.id, p.id, v.id, 1
            FROM carts c
            CROSS JOIN products p
            JOIN product_variants v ON v.product_id = p.id
            WHERE c.customer_id = 1 AND p.name = $1
                AND v.is_active = TRUE AND v.stock > 0
                AND (p.name <> 'Polerón Route' OR v.size = 'M')
            ORDER BY v.id LIMIT 1
        `,
      [name],
    );
  }

  // Devoluciones de pedidos entregados
  const demoReturns = [
    { productName: 'Polerón Route', status: 'REQUESTED' },
    { productName: 'Limpiador Multiuso', status: 'APPROVED' },
    { productName: 'Vela Aromática de Lavanda', status: 'REJECTED' },
    { productName: 'Polera Trip', status: 'COMPLETED' },
  ];

  for (const demo of demoReturns) {
    const [item] = await manager.query<SeedReturnItemRow[]>(
      `
            SELECT oi.*, o.customer_id, o.delivered_at
            FROM order_items oi
            JOIN orders o ON o.id = oi.order_id
            WHERE oi.product_name = $1 AND o.status = 'DELIVERED'
            ORDER BY oi.id LIMIT 1
        `,
      [demo.productName],
    );

    if (!item) throw new Error('Pedido entregado inexistente.');

    const completed = demo.status === 'COMPLETED';
    const requested = demo.status === 'REQUESTED';
    const quantity = 1;

    const createdAt = new Date(new Date(item.delivered_at).getTime() + 3600000);

    const updatedAt = new Date(createdAt.getTime() + (requested ? 0 : 3600000));

    const [saved] = await manager.query<SeedIdRow[]>(
      `
            INSERT INTO returns (
                order_id, status, reason, admin_notes,
                processed_by, created_at, updated_at, completed_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING id
        `,
      [
        item.order_id,
        demo.status,
        'Solicitud de devolución de demostración.',
        requested ? null : 'Solicitud revisada por administración.',
        requested ? null : admin.id,
        createdAt,
        updatedAt,
        completed ? updatedAt : null,
      ],
    );

    const restored = completed ? Math.floor((item.green_point_discount * quantity) / item.quantity) : 0;

    const refund = completed ? item.unit_price * quantity - restored : 0;

    await manager.query(
      `
            INSERT INTO return_items (
                return_id, order_item_id, quantity,
                refund_amount, green_points_restored, restock
            )
            VALUES ($1, $2, $3, $4, $5, $6)
        `,
      [saved.id, item.id, quantity, refund, restored, completed],
    );

    if (completed) {
      await manager.query(
        `
                UPDATE product_variants
                SET stock = stock + $1
                WHERE id = $2 AND product_id = $3
            `,
        [quantity, item.product_variant_id, item.product_id],
      );

      if (item.unit_green_points > 0) {
        await manager.query(
          `
                    INSERT INTO green_point_movements (
                        customer_id, type, points, return_id,
                        description, created_at
                    )
                    VALUES ($1, 'RETURN', $2, $3, $4, $5)
                `,
          [
            item.customer_id,
            -item.unit_green_points * quantity,
            saved.id,
            'Reversión de puntos verdes por devolución',
            updatedAt,
          ],
        );
      }

      if (restored > 0) {
        await manager.query(
          `
                    INSERT INTO green_point_movements (
                        customer_id, type, points, return_id,
                        description, created_at
                    )
                    VALUES ($1, 'REFUND', $2, $3, $4, $5)
                `,
          [item.customer_id, restored, saved.id, 'Restitución de puntos verdes canjeados', updatedAt],
        );
      }

      await manager.query(
        `
                UPDATE orders
                SET payment_status = $1, updated_at = $2
                WHERE id = $3
            `,
        [quantity === item.quantity ? 'REFUNDED' : 'PARTIALLY_REFUNDED', updatedAt, item.order_id],
      );
    }
  }

  // Reportes de problemas
  const demoReports = [
    {
      productName: 'Cala Blanca',
      reason: 'ORDER_NOT_RECEIVED',
      status: 'OPEN',
      description: 'Consulta por el estado de entrega del pedido.',
    },
    {
      productName: 'Polerón Route',
      reason: 'RETURN_REQUEST',
      status: 'IN_REVIEW',
      description: 'Solicitud de orientación para devolver el producto.',
    },
    {
      productName: 'Detergente Sustentable',
      reason: 'DAMAGED_PRODUCT',
      status: 'RESOLVED',
      description: 'Reporte de demostración por envase dañado.',
    },
  ];

  for (const demo of demoReports) {
    const [order] = await manager.query<SeedReportOrderRow[]>(
      `
            SELECT o.id, o.updated_at
            FROM orders o
            JOIN order_items oi ON oi.order_id = o.id
            WHERE oi.product_name = $1
            ORDER BY o.id LIMIT 1
        `,
      [demo.productName],
    );

    if (!order) throw new Error('Pedido inexistente para reporte.');

    const resolved = demo.status === 'RESOLVED';
    const open = demo.status === 'OPEN';

    const createdAt = new Date(new Date(order.updated_at).getTime() + 600000);

    const updatedAt = new Date(createdAt.getTime() + (open ? 0 : 600000));

    await manager.query(
      `
            INSERT INTO order_reports (
                order_id, reason, description, status,
                admin_notes, resolved_by, created_at,
                updated_at, resolved_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `,
      [
        order.id,
        demo.reason,
        demo.description,
        demo.status,
        open ? null : 'Reporte revisado por administración.',
        resolved ? admin.id : null,
        createdAt,
        updatedAt,
        resolved ? updatedAt : null,
      ],
    );
  }

  // Articulos publicados
  for (const article of demoArticles) {
    await manager.query(
      `
            INSERT INTO articles (
                author_id, title, summary, content,
                status, published_at
            )
            VALUES ($1, $2, $3, $4, 'PUBLISHED', NOW())
        `,
      [admin.id, article.title, article.summary, article.content],
    );
  }
}
