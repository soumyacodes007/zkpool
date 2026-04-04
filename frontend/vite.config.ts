import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import wasm from "vite-plugin-wasm";
import topLevelAwait from "vite-plugin-top-level-await";

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        wasm(),
        topLevelAwait(),
        nodePolyfills({
            globals: {
                Buffer: true,
                global: true,
                process: true,
            },
        }),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
            "isomorphic-ws": path.resolve(__dirname, "./src/lib/isomorphic-ws-shim.js"),
        },
    },
    build: {
        target: 'esnext',
    },
    worker: {
        format: 'es',
        plugins: () => [
            wasm(),
            topLevelAwait()
        ]
    },
    optimizeDeps: {
        exclude: ['@midnight-ntwrk/ledger-v8']
    }
})
