import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    env: {
      // Jeder Test bekommt eine frische Datenbank im Arbeitsspeicher
      DATABASE_PATH: ':memory:',
      // Fester Schlüssel nur für Tests, damit sie auch ohne .env laufen
      JWT_SECRET: 'test-secret',
    },
  },
});
