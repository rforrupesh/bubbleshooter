# Bubble Pop Fun – Bubble Shooter

Free browser game. No login, no download. Astro 7 + Bootstrap 5.3, static site, GitHub Pages.
Read `MEMORY.md` first (owner wishes, features, bugs, next tasks). Update it after every change.

## Commands
`npm install` · `npm run dev` · `npm run check` · `npm run build` · `npm run preview`

## Structure
- `src/pages/` : English (`index`, `how-to-play`, `languages`, `blog/`). `src/pages/de/` and `src/pages/fr/` same files with `lang="de"` / `"fr"`. Wrappers; the home wrapper also holds the SEO article under the game (hand-edited HTML, per language).
- `src/components/pages/` : real page code (`HomePage`, `HowToPlay`, `LanguagesPage`, `BlogList`, `BlogPost`), each takes `lang`
- `src/content/blog/<lang>/<slug>.md` : posts; frontmatter `translationKey` links the same post across languages; config in `src/content.config.ts`
- `src/layouts/BaseLayout.astro` : head, canonical, hreflang, navbar, footer
- `src/components/` : `Navbar.astro`, `Footer.astro`, `Game.astro` (game markup, embeds canvas)
- `src/lib/game/` : `game.ts` (`initGame(strings)`), `game.css` (scoped to `.bubble-game`)
- `src/lib/i18n/` : `en.ts` (master keys), `de.ts`, `fr.ts`, `index.ts` (`href()`)
- `src/lib/site.css` : site-wide styles, `--nav-h`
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
- New blog post: add `.md` in `en/`, `de/`, `fr/` with the same `translationKey`; slug (file name) can differ per language. Missing translation is fine, the switcher then links to the blog list.
- New page: add the component in `src/components/pages/`, then a wrapper in `src/pages/`, `de/`, `fr/`.
- Add a language: new file in `i18n/`, add to `languages` and `langNames` in `index.ts`, copy the `src/pages/de/` folder with the new `lang`.
- Internal links via `href()` so the GitHub Pages base path works.
- Never hard-code board size; use `W`, `HEIGHT`. Own code, graphics, sound and text only.
- Before saying done: check, build, test in a browser at phone and PC size, look at a screenshot.
- Reply to the owner in short, simple Hinglish. Zip names: `blasenspass (N).zip`.

- After every change: add a line at the top of `src/lib/changelog.ts` (date, type, en/de/fr).
