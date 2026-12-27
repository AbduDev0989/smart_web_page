import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* Natija ../3d papkasiga chiqadi: 3d/index.html — to'liq ekranli sahifa, 3d/campus.js — asosiy saytga ulanadigan modul. */
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: ['es2020', 'safari14'], // eski iPhone'lar (iOS 15) ham ochsin
    outDir: '../3d',
    emptyOutDir: true,
    assetsInlineLimit: 200000, // devor rasmlari JS ichida: sayt qaysi manzilda ochilsa ham topiladi
    chunkSizeWarningLimit: 2500,
    rollupOptions: { output: { entryFileNames: 'campus.js', assetFileNames: 'campus[extname]', chunkFileNames: '[name].js' } },
  },
});
