import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        colecoes: resolve(__dirname, 'colecoes.html'),
        produto: resolve(__dirname, 'produto.html'),
        sobre: resolve(__dirname, 'sobre.html'),
      },
    },
  },
});
