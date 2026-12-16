// Настройки Prisma CLI: схема, миграции, seed и адрес базы. Prisma находит
// файл по стандартному имени prisma.config.ts. DATABASE_URL берётся из .env
// (локальная база в Docker), а на Render — из переменных сервиса.
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx src/database/seed.ts',
  },
  datasource: {
    url: process.env['DATABASE_URL'],
  },
});
