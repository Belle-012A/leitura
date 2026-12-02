import path from 'node:path';
import { defineConfig } from 'vite';

// O código-fonte fica em src/ (igual ao KiOferta e ao Troca de Livros).
// O build sai em dist/, que é a pasta que o Capacitor empacota no celular.
// src/public/sw.js é copiado como /sw.js (casco offline: F5 sem internet).
export default defineConfig({
  root: './src',
  envDir: '..',          // o .env fica na raiz, fora de src
  publicDir: path.resolve(import.meta.dirname, 'src/public'),
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    minify: false,
  },
});
