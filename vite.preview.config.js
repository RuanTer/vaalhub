// Build used only for the private review preview (not the live site).
import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config.js';

export default mergeConfig(base, defineConfig({
  base: './',
  publicDir: false,
  build: { outDir: '/home/claude/preview', emptyOutDir: true },
}));
