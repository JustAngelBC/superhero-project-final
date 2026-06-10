import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 100).notNullable();
    table.string('email', 120).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('categories', (table) => {
    table.increments('id').primary();
    table.string('name', 80).notNullable().unique();
    table.string('slug', 80).notNullable().unique();
    table.string('accent_color', 20).notNullable().defaultTo('#ffe600');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('products', (table) => {
    table.increments('id').primary();
    table.integer('category_id').unsigned().notNullable().references('id').inTable('categories').onDelete('RESTRICT');
    table.string('name', 120).notNullable().unique();
    table.string('slug', 120).notNullable().unique();
    table.text('description').notNullable();
    table.decimal('price', 10, 2).notNullable();
    table.integer('stock').unsigned().notNullable().defaultTo(0);
    table.string('image_url', 255).notNullable();
    table.string('badge', 60);
    table.jsonb('specs').notNullable().defaultTo('{}');
    table.boolean('is_featured').notNullable().defaultTo(false);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('cart_items', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.integer('product_id').unsigned().notNullable().references('id').inTable('products').onDelete('CASCADE');
    table.integer('quantity').unsigned().notNullable().defaultTo(1);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    table.unique(['user_id', 'product_id']);
  });

  await knex.schema.createTable('orders', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('customer_name', 120).notNullable();
    table.string('email', 120).notNullable();
    table.string('phone', 40).notNullable();
    table.string('address', 180).notNullable();
    table.string('city', 80).notNullable();
    table.string('postal_code', 20).notNullable();
    table.string('payment_method', 40).notNullable();
    table.decimal('subtotal', 10, 2).notNullable();
    table.decimal('shipping', 10, 2).notNullable();
    table.decimal('tax', 10, 2).notNullable();
    table.decimal('total', 10, 2).notNullable();
    table.string('status', 40).notNullable().defaultTo('confirmed');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('order_items', (table) => {
    table.increments('id').primary();
    table.integer('order_id').unsigned().notNullable().references('id').inTable('orders').onDelete('CASCADE');
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('SET NULL');
    table.string('product_name', 120).notNullable();
    table.decimal('unit_price', 10, 2).notNullable();
    table.integer('quantity').unsigned().notNullable();
    table.decimal('total', 10, 2).notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('order_items');
  await knex.schema.dropTableIfExists('orders');
  await knex.schema.dropTableIfExists('cart_items');
  await knex.schema.dropTableIfExists('products');
  await knex.schema.dropTableIfExists('categories');
  await knex.schema.dropTableIfExists('users');
}
