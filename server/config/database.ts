/**
 * Database Configuration
 * 
 * This file manages database connection settings.
 * Supports SQLite (default) and future migrations to PostgreSQL/MySQL
 * 
 * To switch databases:
 * 1. Update prisma/schema.prisma datasource block
 * 2. Update DATABASE_URL in .env
 * 3. Run: pnpm exec prisma migrate dev --name migration_name
 */

export const DATABASE_CONFIG = {
  // Current: SQLite (Local Development)
  provider: "sqlite",
  url: process.env.DATABASE_URL || "file:./dev.db",
  
  // Future: PostgreSQL (Production)
  // provider: "postgresql",
  // url: process.env.DATABASE_URL || "postgresql://user:password@localhost:5432/erp_db",
  
  // Future: MySQL
  // provider: "mysql",
  // url: process.env.DATABASE_URL || "mysql://user:password@localhost:3306/erp_db",
};

export const PRISMA_GENERATORS = {
  client: {
    provider: "prisma-client-js",
  },
};

/**
 * Migration Guide:
 * 
 * SQLite → PostgreSQL:
 * 1. Install PostgreSQL client and Neon (or your DB provider)
 * 2. Update DATABASE_URL in .env: postgresql://user:pass@host/dbname
 * 3. In prisma/schema.prisma, change:
 *    datasource db {
 *      provider = "postgresql"
 *      url      = env("DATABASE_URL")
 *    }
 * 4. Run: pnpm exec prisma migrate deploy
 * 5. Run: pnpm seed (optional: re-seed data)
 * 
 * SQLite → MySQL:
 * 1. Install MySQL and update DATABASE_URL
 * 2. Change provider in schema.prisma to "mysql"
 * 3. Run migration commands above
 */
