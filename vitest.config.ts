import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
    // tests in next.js app in web/
    exclude: ['**/node_modules/**', 'web/**'],
    // kein fehler, solange es (noch) keine unit tests gibt
    passWithNoTests: true,
    // falls unit tests die datenbank nutzen: test-datenbank, nacheinander
    fileParallelism: false,
    env: {
      DATABASE_URL: 'postgres://postgres:postgres@localhost:5433/bidcore_test',
      JWT_SECRET: 'test-secret',
      TZ: 'Europe/Berlin',
    },
  },
});
