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
    },
  },
});
