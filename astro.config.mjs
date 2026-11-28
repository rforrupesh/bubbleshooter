import { defineConfig } from 'astro/config';

// GitHub Actions sets SITE_URL and BASE_PATH automatically (see .github/workflows/deploy.yml).
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
});
