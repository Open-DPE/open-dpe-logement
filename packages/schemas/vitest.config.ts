import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    conditions: ['development', 'import', 'module', 'default'],
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.{test,spec}.ts'],
    typecheck: {
      tsconfig: './tsconfig.test.json',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      reporter: ['text', 'html'],
      // Seuils de non-régression (couverture mesurée : 100 % des lignes, 97 % des branches)
      thresholds: { lines: 100, functions: 100, branches: 95, statements: 100 },
    },
  },
})
