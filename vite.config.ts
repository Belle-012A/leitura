import { defineConfig } from 'vite';

// O código-fonte fica em src/ (igual ao KiOferta e ao Troca de Livros).
// O build sai em dist/, que é a pasta que o Capacitor empacota no celular.
export default defineConfig({
  root: './src',
  envDir: '..',          // o .env fica na raiz, fora de src
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    minify: false,
  },
});
