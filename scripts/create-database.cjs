const { Client } = require('pg');

const databaseName = process.env.DB_NAME || 'techstore';

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '123',
  database: 'postgres',
});

async function main() {
  await client.connect();

  const existing = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [databaseName]);

  if (existing.rowCount === 0) {
    await client.query(`CREATE DATABASE ${databaseName}`);
    console.log(`Base de datos '${databaseName}' creada.`);
  } else {
    console.log(`La base de datos '${databaseName}' ya existe.`);
  }

  await client.end();
}

main().catch(async (error) => {
  console.error(error.message);
  try {
    await client.end();
  } catch {
    // Ignore close errors after connection failures.
  }
  process.exit(1);
});
