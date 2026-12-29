import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { licences } from './tools/licences.ts';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    licences(),
    /* The screens and the part that makes PDFs are kept at the first visit, so the website works without internet. src/main.tsx registers it.
       No manifest, so that no phone offers to install the website: such a copy would not see the CVs. */
    VitePWA({ registerType: 'prompt', injectRegister: false, manifest: false, workbox: { globPatterns: ['**/*.{html,js,css,woff2}'], navigateFallbackDenylist: [/\.txt$/] } })
  ],
  build: {
    assetsInlineLimit: 0,                    // small font files stay files
    ...(mode === 'test' && { outDir: 'dist-test', rolldownOptions: { input: ['index.html', 'lab.html'] } })      // with the test page
  },
  test: { include: ['tests/unit/**/*.test.ts'] }
}));
