import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { contentSecurityPolicy } from './csp-plugin.js';
import { htmlPartials } from './html-partials.js';
import { API_BASE_URL } from './src/config.js';

export default defineConfig({
  base: '/Web-programming/',
  plugins: [
    htmlPartials(resolve(import.meta.dirname, 'partials')),
    contentSecurityPolicy(new URL(API_BASE_URL).origin),
  ],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        details: 'details.html',
        about: 'about.html',
        admin: 'admin.html',
        adminEdit: 'admin-edit.html',
        notFound: '404.html',
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
    testTimeout: 20_000,
    coverage: {
      include: ['src/**/*.ts'],
      thresholds: {
        lines: 80,
        'src/{collection,catalog-query,paginate,item-diff,parse,form-data,validators}.ts': {
          lines: 80,
        },
        'src/{storage,stored-set,http-service,mock-service,retry}.ts': { lines: 80 },
      },
    },
  },
});
