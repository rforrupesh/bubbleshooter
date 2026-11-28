import { defineConfig } from 'astro/config';
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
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
      const codes = {};
      for (const f of readdirSync(folder).filter((n) => n.endsWith('.js'))) {
        let code = readFileSync(join(folder, f), 'utf8');
        if (code.includes('spielstand')) {
          code = JavaScriptObfuscator.obfuscate(code, {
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
        }
        codes[f] = code;
        renamed.push([f, createHash('sha1').update(code).digest('hex').slice(0, 8) + '.js']);
      }
      // scripts that import each other (shared chunks) must point to the new names too
      for (const [f, neutral] of renamed) {
        let code = codes[f];
        for (const [a, b] of renamed) code = code.replaceAll(a, b);
        writeFileSync(join(folder, neutral), code);
        if (neutral !== f) rmSync(join(folder, f));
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
