import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    env: {
      DATABASE_URL: 'postgresql://admin:mini_board_pass@localhost:5433/mini_issue_board_test',
      JWT_SECRET: 'dev-jwt-secret-mini-issue-board-2026',
      ADMIN_PASSWORD: 'dev-admin-2026',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/__tests__/**', 'src/index.ts', 'src/**/*.d.ts'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
    fileParallelism: false,
  },
})
