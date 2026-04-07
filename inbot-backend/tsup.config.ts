import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/server.ts'],
  outDir: 'dist',
  clean: true,
  format: ['esm'],
  target: 'node22',
  splitting: false,
  sourcemap: true,
  minify: false,
})
