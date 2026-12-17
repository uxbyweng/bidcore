import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      // Verbindung zur Test-Datenbank für PostgreSQL
      DATABASE_URL: 'postgres://postgres:postgres@localhost:5433/bidcore_test',
      // Fester Schlüssel nur für Tests, damit sie auch ohne .env laufen
      JWT_SECRET: 'test-secret',
    },
  },
});
