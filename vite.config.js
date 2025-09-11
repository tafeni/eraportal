import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.js'],
            refresh: true,
        }),
        react(),
    ],
    resolve: {
        alias: {
            '@': resolve(__dirname, 'resources/js'),
        },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    // Split React into its own chunk
                    react: ['react', 'react-dom'],

                    // Split common utilities
                    vendor: ['axios', 'lodash'],

                    // You can add more groups if needed (e.g., charting libraries)
                    // charts: ['chart.js', 'd3'],
                },
            },
        },
        chunkSizeWarningLimit: 1000, // optional: silence warning up to 1MB
    },
});
