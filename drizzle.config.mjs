import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle',
  schema: './db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    // Para `generate` no se usa conexion real, pero `studio` y `push` si la requieren.
    url: process.env.DATABASE_URL ?? 'postgres://user:pass@localhost:5432/db',
  },
  verbose: true,
  strict: true,
});
