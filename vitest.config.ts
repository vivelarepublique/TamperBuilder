import { createSelectedFrameworkPlugins } from './config/framework-vite-plugins.ts';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: { conditions: ['browser'] },
    plugins: createSelectedFrameworkPlugins(undefined, true),
    test: {
        clearMocks: true,
        environment: 'node',
        include: ['tests/**/*.test.ts'],
        setupFiles: ['tests/setup/native-dialog.ts'],
    },
});
