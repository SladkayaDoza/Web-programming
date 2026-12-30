import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        details: 'details.html',
        about: 'about.html',
        admin: 'admin.html',
        adminEdit: 'admin-edit.html',
      },
    },
  },
});
