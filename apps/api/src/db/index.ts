import { drizzle } from 'drizzle-orm/postgres-js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';
import * as schema from './schema';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (!process.env.DATABASE_URL) {
  try {
    process.loadEnvFile(path.resolve(__dirname, '../../../../.env'));
  } catch {
    try {
      process.loadEnvFile(path.resolve(__dirname, '../../../.env'));
    } catch {
      // Ignorar si ya está provisto en variables de entorno del sistema
    }
  }
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.warn('[DB] ADVERTENCIA: DATABASE_URL no está definida en las variables de entorno.');
}

// Para serverless/pooler de Supabase (puerto 6543) o Postgres local
const client = postgres(connectionString ?? '', {
  prepare: false, // Recomendado para Transaction Pooler de Supabase
});

export const db = drizzle(client, { schema });
export { eq } from 'drizzle-orm';
export * from './schema';
