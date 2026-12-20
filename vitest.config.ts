import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['packages/shell-*/test/**/*.test.ts'],
        environment: 'node',
        globals: false,
        restoreMocks: true,
    },
});
