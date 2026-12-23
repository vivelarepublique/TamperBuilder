import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: { conditions: ['browser'] },
    test: {
        clearMocks: true,
        environment: 'node',
        include: ['tests/**/*.test.ts'],
    },
});
