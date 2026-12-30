import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddQueryIndexes1798657057813 implements MigrationInterface {

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE INDEX "idx_users_profile_file" ON "users" ("profile_file_id")`);
        await queryRunner.query(`CREATE INDEX "idx_producers_banner_file" ON "producers" ("banner_file_id")`);
        await queryRunner.query(`CREATE INDEX "idx_producers_category" ON "producers" ("category_id")`);
        await queryRunner.query(`CREATE INDEX "idx_producers_logo_file" ON "producers" ("logo_file_id")`);
        await queryRunner.query(`CREATE INDEX "idx_categories_image_file" ON "categories" ("image_file_id")`);
        await queryRunner.query(`CREATE INDEX "idx_products_category" ON "products" ("category_id")`);
        await queryRunner.query(`CREATE INDEX "idx_products_producer" ON "products" ("producer_id")`);
        await queryRunner.query(`CREATE INDEX "idx_product_sustainability_attribute" ON "product_sustainability_attributes" ("sustainability_attribute_id")`);
        await queryRunner.query(`CREATE INDEX "idx_addresses_customer" ON "addresses" ("customer_id")`);
        await queryRunner.query(`CREATE INDEX "idx_orders_address" ON "orders" ("address_id")`);
        await queryRunner.query(`CREATE INDEX "idx_orders_customer" ON "orders" ("customer_id")`);
        await queryRunner.query(`CREATE INDEX "idx_orders_created_at" ON "orders" ("created_at")`);
        await queryRunner.query(`CREATE INDEX "idx_orders_status" ON "orders" ("status")`);
        await queryRunner.query(`CREATE INDEX "idx_returns_order" ON "returns" ("order_id")`);
        await queryRunner.query(`CREATE INDEX "idx_returns_processed_by" ON "returns" ("processed_by")`);
        await queryRunner.query(`CREATE INDEX "idx_return_items_order_item" ON "return_items" ("order_item_id")`);
        await queryRunner.query(`CREATE INDEX "idx_reviews_product" ON "reviews" ("product_id")`);
        await queryRunner.query(`CREATE INDEX "idx_favorites_product" ON "favorites" ("product_id")`);
        await queryRunner.query(`CREATE INDEX "idx_green_point_movements_customer" ON "green_point_movements" ("customer_id")`);
        await queryRunner.query(`CREATE INDEX "idx_articles_author" ON "articles" ("author_id")`);
        await queryRunner.query(`CREATE INDEX "idx_articles_cover_file" ON "articles" ("cover_file_id")`);
        await queryRunner.query(`CREATE INDEX "idx_stock_notifications_product" ON "stock_notifications" ("product_id")`);
        await queryRunner.query(`CREATE INDEX "idx_order_status_history_user" ON "order_status_history" ("changed_by_user_id")`);
        await queryRunner.query(`CREATE INDEX "idx_order_reports_resolved_by" ON "order_reports" ("resolved_by")`);
        await queryRunner.query(`CREATE INDEX "idx_producer_sustainability_attribute" ON "producer_sustainability_attributes" ("sustainability_attribute_id")`);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "idx_producer_sustainability_attribute"`);
        await queryRunner.query(`DROP INDEX "idx_order_reports_resolved_by"`);
        await queryRunner.query(`DROP INDEX "idx_order_status_history_user"`);
        await queryRunner.query(`DROP INDEX "idx_stock_notifications_product"`);
        await queryRunner.query(`DROP INDEX "idx_articles_cover_file"`);
        await queryRunner.query(`DROP INDEX "idx_articles_author"`);
        await queryRunner.query(`DROP INDEX "idx_green_point_movements_customer"`);
        await queryRunner.query(`DROP INDEX "idx_favorites_product"`);
        await queryRunner.query(`DROP INDEX "idx_reviews_product"`);
        await queryRunner.query(`DROP INDEX "idx_return_items_order_item"`);
        await queryRunner.query(`DROP INDEX "idx_returns_processed_by"`);
        await queryRunner.query(`DROP INDEX "idx_returns_order"`);
        await queryRunner.query(`DROP INDEX "idx_orders_status"`);
        await queryRunner.query(`DROP INDEX "idx_orders_created_at"`);
        await queryRunner.query(`DROP INDEX "idx_orders_customer"`);
        await queryRunner.query(`DROP INDEX "idx_orders_address"`);
        await queryRunner.query(`DROP INDEX "idx_addresses_customer"`);
        await queryRunner.query(`DROP INDEX "idx_product_sustainability_attribute"`);
        await queryRunner.query(`DROP INDEX "idx_products_producer"`);
        await queryRunner.query(`DROP INDEX "idx_products_category"`);
        await queryRunner.query(`DROP INDEX "idx_categories_image_file"`);
        await queryRunner.query(`DROP INDEX "idx_producers_logo_file"`);
        await queryRunner.query(`DROP INDEX "idx_producers_category"`);
        await queryRunner.query(`DROP INDEX "idx_producers_banner_file"`);
        await queryRunner.query(`DROP INDEX "idx_users_profile_file"`);
    }
}
