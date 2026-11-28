# Bubble Pop Fun – Bubble Shooter

Free browser game. No login, no download. Astro 7 + Bootstrap 5.3, static site, GitHub Pages.
Read `MEMORY.md` first (owner wishes, features, bugs, next tasks). Update it after every change.

## Commands
`npm install` · `npm run dev` · `npm run check` · `npm run build` · `npm run preview`

## Structure
- `src/pages/[...lang]/` : `index.astro` (game), `how-to-play.astro`, `languages.astro`, `blog/index.astro`, `blog/[slug].astro`
- `src/layouts/BaseLayout.astro` : head, canonical, hreflang, navbar, footer
- `src/components/` : `Navbar.astro`, `Footer.astro`, `Game.astro` (game markup, embeds canvas)
- `src/lib/game/` : `game.ts` (`initGame(strings)`), `game.css` (scoped to `.bubble-game`)
- `src/lib/i18n/` : `en.ts` (master keys), `de.ts`, `fr.ts`, `index.ts` (`href()`, `langPaths()`)
- `src/lib/site.css` : site-wide styles, `--nav-h`
- `src/content/blog/<lang>/<slug>.md` : blog posts (same file name in each language = same post); config in `src/content.config.ts`
- `public/` : favicon, `sounds/`
- `.github/workflows/deploy.yml` : deploy on push to `main`

## game.ts map (still `@ts-nocheck`)
Board `pos() neigh() flood()`; shot `move() hit() cellFor() land()` (preview `path()` shares them);
effects `pop() drop() effects() spread() link()`; score `hud() queueParty() celebrate()`;
milestones `checkMile() award() toast() summary()`; audio `play() musicUpdate()`; UI `showSheet() fit()`; save `save() restore()`.
Language object is `tr` (`t` is used as a local name).

## Rules
- All visible text goes in the language files; every language has the same keys.
- One game only: embed with `<Game t={t} />` (one per page, it uses ids).
- New blog post: add `.md` in `en/`, `de/`, `fr/` with the same file name. Missing translation is fine, the switcher then links to the blog list.
- Add a language: new file in `i18n/`, add to `languages` and `langNames` in `index.ts`.
- Internal links via `href()` so the GitHub Pages base path works.
- Never hard-code board size; use `W`, `HEIGHT`. Own code, graphics, sound and text only.
- Before saying done: check, build, test in a browser at phone and PC size, look at a screenshot.
- Reply to the owner in short, simple Hinglish. Zip names: `blasenspass (N).zip`.
