import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import JavaScriptObfuscator from 'javascript-obfuscator';

// After build: (1) scramble the game script so it is not readable in the browser (only the file that holds
// the game, found by its storage key; libraries stay as they are), (2) give every script a neutral hashed
// name so no file name says "astro".
const protectGame = {
  name: 'protect-game',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const folder = join(fileURLToPath(dir), 'static');
      const renamed = [];
      for (const f of readdirSync(folder).filter((n) => n.endsWith('.js'))) {
        let file = join(folder, f);
        let code = readFileSync(file, 'utf8');
        if (code.includes('spielstand')) {
          const out = JavaScriptObfuscator.obfuscate(code, {
            compact: true,
            stringArray: true,
            stringArrayThreshold: 0.75,
            stringArrayEncoding: ['base64'],
            identifierNamesGenerator: 'hexadecimal',
            renameGlobals: false,
            splitStrings: false,
            controlFlowFlattening: false,
            deadCodeInjection: false,
            selfDefending: false,
            debugProtection: false,
          }).getObfuscatedCode();
          writeFileSync(file, out);
          code = out;
        }
        const neutral = createHash('sha1').update(code).digest('hex').slice(0, 8) + '.js';
        renameSync(file, join(folder, neutral));
        renamed.push([f, neutral]);
      }
      const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
      for (const h of walk(fileURLToPath(dir)).filter((n) => n.endsWith('.html'))) {
        let html = readFileSync(h, 'utf8');
        for (const [a, b] of renamed) html = html.replaceAll(a, b);
        writeFileSync(h, html);
      }
    },
  },
};

// GitHub Actions sets SITE_URL and BASE_PATH automatically (see .github/workflows/deploy.yml).
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  build: { assets: 'static' },
  integrations: [protectGame],
  vite: {
    build: {
      rollupOptions: {
        output: {
          entryFileNames: 'static/[hash].js',
          chunkFileNames: 'static/[hash].js',
          assetFileNames: 'static/[hash][extname]',
        },
      },
    },
  },
});
