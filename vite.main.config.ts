import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config
export default defineConfig({
  plugins: [tsconfigPaths()],
  resolve: {
    mainFields: ['module', 'jsnext:main', 'jsnext']
  },

  build: {
    lib: {
      entry: 'src/main.ts',
      formats: ['es'],
      fileName: () => 'main.js'
    },
    rollupOptions: {
      external: ['electron', 'path', 'electron-squirrel-startup'],
      output: {
        format: 'es'
      }
    }
  }
});
