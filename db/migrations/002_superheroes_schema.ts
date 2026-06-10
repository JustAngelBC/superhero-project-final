import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('catsuperheroe', (table) => {
    table.increments('id').primary();
    table.string('nombre', 120).notNullable().unique();
    table.string('slug', 140).notNullable().unique();
    table.string('universo', 80).notNullable();
    table.string('universo_slug', 80).notNullable();
    table.string('poder', 255).notNullable();
    table.string('fortaleza', 255);
    table.string('resistencia', 255);
    table.string('debilidad', 255);
    table.text('descripcion').notNullable();
    table.decimal('precio', 10, 2).notNullable().defaultTo(0);
    table.integer('stock').unsigned().notNullable().defaultTo(12);
    table.string('imagen_url', 255).notNullable();
    table.string('badge', 60);
    table.boolean('destacado').notNullable().defaultTo(false);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('favorites', (table) => {
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.integer('superheroe_id').unsigned().notNullable().references('id').inTable('catsuperheroe').onDelete('CASCADE');
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.primary(['user_id', 'superheroe_id']);
  });

  await knex.schema.createTable('hero_cart_items', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.integer('superheroe_id').unsigned().notNullable().references('id').inTable('catsuperheroe').onDelete('CASCADE');
    table.integer('quantity').unsigned().notNullable().defaultTo(1);
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    table.unique(['user_id', 'superheroe_id']);
  });

  await knex.schema.createTable('hero_orders', (table) => {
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

  await knex.schema.createTable('hero_order_items', (table) => {
    table.increments('id').primary();
    table.integer('order_id').unsigned().notNullable().references('id').inTable('hero_orders').onDelete('CASCADE');
    table.integer('superheroe_id').unsigned().references('id').inTable('catsuperheroe').onDelete('SET NULL');
    table.string('hero_name', 120).notNullable();
    table.decimal('unit_price', 10, 2).notNullable();
    table.integer('quantity').unsigned().notNullable();
    table.decimal('total', 10, 2).notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists('hero_order_items');
  await knex.schema.dropTableIfExists('hero_orders');
  await knex.schema.dropTableIfExists('hero_cart_items');
  await knex.schema.dropTableIfExists('favorites');
  await knex.schema.dropTableIfExists('catsuperheroe');
}
