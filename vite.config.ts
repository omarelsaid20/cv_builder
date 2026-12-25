import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: {
    assetsInlineLimit: 0,                    // small font files stay files
    ...(mode === 'test' && { outDir: 'dist-test', rolldownOptions: { input: ['index.html', 'lab.html'] } })      // with the test page
  },
  test: { include: ['tests/unit/**/*.test.ts'] }
}));
