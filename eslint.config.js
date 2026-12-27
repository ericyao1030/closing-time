import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist/', 'coverage/', '.claude/']),
  js.configs.recommended,
  // Only these files may touch the browser. Leaving the rules out makes lint
  // catch them if they try.
  {
    files: ['src/main.js', 'src/browser/*.js'],
    languageOptions: {
      globals: {
        window: 'readonly', document: 'readonly', console: 'readonly',
        performance: 'readonly', requestAnimationFrame: 'readonly',
      },
    },
  },
]);
