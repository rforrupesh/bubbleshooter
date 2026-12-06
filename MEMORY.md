# Project memory
Last update: 2026-12-05 (voice cheers by total popped 5/7/10/14/18 or combo 2-6 `cheer()` + toggle `voice`, own mp3 in public/sounds/voice else speechSynthesis; owner rejected deep candy shadow, keep plain; new toggle `blink` in Customize; Candy theme = index 3, `candy()`, default theme; hop before pop `HOP=9` in pop(); owner chose: NO top-wall bounce, shot sticks at top row (removed topOK); performance: bubble sprite cache `dot()`/`dotSlow()`, fast `hit()`, path cap 3500)

## Owner
- Talks in Hinglish, short requests, often with typos. Uses PC, phone and tablet matter.
- Zip file names: `blasenspass (N).zip`, N goes up by 1 with each new zip (current: 38)
- Plan: micro niche "Bubble Shooter" web game; English first, then other languages on other domains/folders; beginner to advanced.
- Free, no login, no download, hosted on GitHub Pages. Will supply own custom sounds later.

## Likes
- HD, crisp bubbles; rich animation (pop, falling, aim path, trail, combo glow lines)
- Sound on actions (NO aiming tick, removed by owner); music
- Big board with room above the red line; focus on the game
- Clear score and record, celebration on new record
- Three-line menu bottom right; SVG icons

## Does not want
- Blurry graphics, small or cramped layout, UI that distracts or gets stuck

## Current state
- Zip 13: moved to Astro + Bootstrap. Languages EN (`/`), DE (`/de/`), FR (`/fr/`); pages: game and how-to-play. Replaces the old two HTML files.
- Names "Bubble Pop Fun" / "Blasenspaß" / "Bulles Fun" are placeholders; trademark not checked.
- French text not reviewed by a native speaker.
- Not deployed; GitHub workflow not yet run. Not verified on a real device.
- Same browser storage keys as before, shared by all languages.

- Zip 14: folders fixed to real Astro structure (src/, public/, .github/workflows/deploy.yml). Added blog (`src/content/blog/<lang>/<slug>.md`, 2 posts x EN/DE/FR) and language page `/languages/`. Old sample `astro.yml` removed (Node 20 caused build error). Live URL: rforrupesh.github.io/bubbleshooter/

- Zip 15: explicit page folders `src/pages/` (EN, `/`), `src/pages/de/`, `src/pages/fr/` with thin wrappers; real page code in `src/components/pages/`. Blog posts linked by `translationKey` in frontmatter, each language has its own slug (e.g. `/de/blog/so-zielst-du-richtig/`).

- Zip 16: ~1000-word SEO text under the game on `/`, `/de/`, `/fr/`. It sits in the wrapper files (`src/pages/index.astro`, `de/index.astro`, `fr/index.astro`) inside `<HomePage>` (HomePage has a `<slot />` under the game) so the owner can edit it by hand. Text is not in the i18n files on purpose. Keep it true to the game (levels: easy 4 colors/row every 8, medium 5/6, hard 6/5 + short aim guide).

- Zip 17: schema.org JSON-LD added. `BaseLayout` prints one `@graph` per page: WebSite always, BreadcrumbList on inner pages, plus extra objects from its `schema` prop. Home (`HomePage`, prop `faq`): VideoGame+WebApplication and FAQPage. Blog post: BlogPosting. FAQ schema text is a plain copy of the visible FAQ in `src/pages/index.astro`, `de/`, `fr/` (const `faq`). Change the FAQ there = change both. No rating/review schema on purpose (no real ratings). No image in schema yet (add when a share image exists).

- Zip 18: owner does not want people to see it is Astro or read the game code. `astro.config.mjs`: assets folder is `/static/` (not `/_astro/`), all file names are neutral hashes (no "astro" anywhere in `dist`), and the small integration `protectGame` obfuscates the game script after build (found by its storage key `spielstand`; bootstrap chunk is left alone) with `javascript-obfuscator` (devDependency, light settings so the game stays fast). Tested in headless Chrome: game loads and shoots, no console errors. If the storage key in `game.ts` is ever renamed, update the check in `protectGame`. Not 100% hiding: browser JS can never be fully secret, and source in a public GitHub repo is readable.

- Zip 46: PC keyboard shortcuts. Handler = end of `game.ts` ("Keyboard (PC)"), `fire()` extracted from the pointer handler. Keys: arrows aim (Shift = 5 deg jump, Up = straight), Space/Enter shoot (also resume / restart), S swap, 1-3 powers, P pause, F fullscreen, C/M Customize, D Daily, ?/K shortcuts window, Esc close. Ignored with Ctrl/Meta/Alt, in inputs, or while a window is open. List lives in `src/lib/shortcuts.ts` + i18n `sc` (rows texts); shown by `ShortcutsList.astro` on page `/shortcuts/` (+de, fr) and in modal `#scModal`. Footer link `ft.shortcuts`. Pause menu hint button `#kbopen` (PC only). If you change a key: handler + shortcuts.ts.
- Zip 45: Quick wins + long goal in `game.ts` (`smallWins`, `RANKS` [0,200,1000,3000,8000,20000], `life` in localStorage `pops`, `gamePops` per game). New badges first/pop25/roll. Rank line + bar in pause menu (`#rankline`, `#rankfill`) and a small line on game over. Rank-up toast. Counts in `pop()` and `drop()`.
- Zip 44: Variable reward = golden bubble in `game.ts` (`goldSpawn`, `goldCheck`, `goldReward`, `GOLDP`=.12 chance per turn, one at a time). Flag lives on the row array (`row.g` = Set of columns) so it moves with rows; saved as `gold` list in the save and restored. Reward when the cell becomes null by any means (checked at start of `turnEnd`): 50% +300, 35% free power (the ones on cooldown, else +300), 15% jackpot +1000. Draw: ring + star in `draw()`. Key `jackpot` in i18n.
- Zip 43: Zeigarnik "unfinished" hints in `game.ts`: `hook()` (near record if within max(250, 20% of record), else next milestone, daily = next star) shown in the pause menu (replaces tagline while a game is running) and at game over (yellow first line of `summary()`); `nearClear()` shows "Only N bubbles left" once when <=8 bubbles remain.
- Zip 42: Signature sound in `game.ts` (`SIG`, `bell`, `PENTA`): pop = pitched bloop on pentatonic scale (same notes as music), chains/combos climb the scale (`play('pop',wait,k)`), motifs for `win`, `over` and `logo` (start jingle, only on first Play). Custom files in `SOUNDS` still override. Owner can hear a demo: signature-sound-demo.wav.
- Zip 41: Navbar order Play, Customize, Daily, Blog, About + "More" dropdown (How to Play, Updates, Feedback, FAQ); Bootstrap dropdown JS. New pages /faq/ and /feedback/ (+de, fr). FAQ text now lives in `src/lib/faq.ts` (home wrappers import it, edit only there). Feedback form opens mailto to `CONTACT_EMAIL` in `site.ts`; while empty the page shows "coming soon". Owner must fill CONTACT_EMAIL.
- Zip 40: Daily psychology: 3 stars (1000/2500/5000, shown under score as "X more for ⭐"), free power gift of the day (`giftIdx`, ready at start), streak-loss message, next streak goal, countdown to new board in modal.
- Zip 39: Daily Challenge. Navbar tab "Daily" (game page only) opens modal `#dlModal` (Game.astro, code at end of game.ts, event `daily`, also `#daily` hash). Seeded random `rnd` (seed = date + COLS, so phone and PC boards differ), always medium. `daily` var = mode on; daily game is NOT saved (normal save kept, "Back to normal game" restores it) and does not change the normal high score. Stats in localStorage key `daily` {day,best,streak,last}; streak counts a day when score>0. Keys `navDaily` + `daily{}` in all 3 languages. Tested: same board for 2 browsers, no console errors. Not done: separate /daily-challenge/ SEO page, share button text for daily. Also: selecting bomb/fire/rocket no longer shows a toast with confetti.
- Zip 38: footer language switch is now a dropdown with SVG flags (`.lang-dd`, `<details>`, opens upwards, closes on outside click/Esc). Flags in `src/lib/flags.ts` (add one per new language).
- Zip 37: theme switch Dark / System / Light in the footer (`.theme-switch`, script in `Footer.astro`). Same setting as Customize: `custom.mode` 0 dark, 1 light, 2 system (new, `CZ_MAX.mode:3`; `isL()` in game.ts follows `prefers-color-scheme`). Footer writes localStorage and fires `themechange`; game fires `themesync` from `applyCfg()` so footer highlight follows Customize. Head script in `BaseLayout.astro` handles mode 2. Customize label renamed to Appearance.
- Zip 36: 3-column footer (brand+social / Explore / Legal + bottom bar with © year and language switcher) in `Footer.astro`, styles at end of `site.css`. New pages about, privacy-policy, terms, cookie-policy (`InfoPage.astro`, text in `ft` + `info` keys of each language file, wrappers in pages/de/fr). `src/lib/site.ts` holds `CONTACT_EMAIL` and `SOCIAL` urls: empty = hidden in footer. Owner must fill them. Legal texts are short drafts (no tracking, local storage only, GitHub Pages hosting): owner should review.
- Zip 35: navbar "Customize" tab is rendered only on the game/home page (`page === ''` in `Navbar.astro`); other pages no longer show it.
- Zip 34: score bug on phone. Could not reproduce in Chromium phone/landscape sizes (EN/DE/FR, light/dark, big scores: HUD `#p`/`#r` fine). Hardened `hud()`: `Element.animate` in try/catch (it threw on some browsers and left score at 0), high score written before the animation, rAF falls back to setTimeout. Removed duplicate `#vibrow` row in `Game.astro`. Still need owner phone model/browser + screenshot if it keeps happening.
- Zip 33: inline SVG icons (stroke style, 24x24) on every Customize row, section/tab, title, Preview/Reset/OK buttons and the navbar tab; emoji removed from `cz.title`. Icon paths in the `ICONS` map in `Game.astro` (used with `set:html`).
- Zip 32: PC Customize modal is wide (1000px max) like a settings dialog: sections became tabs (Appearance, Effects, Gameplay, Game Settings, Screen; built in `initGame` from the sheet's `details.sec`), two columns per tab, footer = Preview / Reset on the left, Cancel (restores settings from when it was opened, `snap0`) and OK on the right. Phone/tablet sheet unchanged.
- Zip 31: on PC (`BIG`) the Customize panel opens in a Bootstrap modal (`#czModal` in `Game.astro`; `Modal` from `bootstrap/js/dist/modal` is passed to `initGame(tr, Modal)` so the obfuscated game file does not contain Bootstrap). `showSheet()` uses `sheetOn` and moves `#sheet` into the modal body; phone/tablet keep the sheet. The tab in the navbar and the 3-dot button both open it. `astro.config.mjs` `protectGame` now also rewrites the names inside JS files (shared chunks like Bootstrap's selector-engine returned 404 before).
- Zip 30: navbar tab "Customize" (`#navCustomize` in `Navbar.astro`, text `cz.title`). On the game page it fires the `customize` event (game.ts opens the panel); on other pages it links to `/#customize`, which opens the panel on load.
- Zip 29: the three-dot menu is now a **Customize** panel (`#sheet`, collapsible sections). Settings object `cfg` in game.ts (defaults `CZ_DEF`, saved in localStorage key `custom`, applied live by `applyCfg()`). Appearance: bubble theme (`dot()`: classic/glossy/flat/candy/neon), color palettes (`PALS`, `applyPalette()` rewrites `COLORS`/`SHADE` in place), background (`BGS`), cannon skin (`CANNONS`), bubble size (`SZ`, visual only), glow. Effects: pop style (`popStyle()`), particles (`PK()`), shake (`SK()`), animation speed (`AS()`). Gameplay: aim guide (landing ring), trajectory line (dots) both in `path()`, next-bubble preview (also disables swap), left-handed (`.lefty` class + Next bubble on the right), color-blind (Okabe-Ito palette + a symbol per color, `mark()`). Settings: sound, music, vibration (hidden if unsupported), difficulty, reduced motion (default = OS setting). Screen: light/dark (`.light`), fullscreen (disabled if unsupported), UI scale (`--ui`). Actions: Preview Changes (`preview()`, closes panel 3 s and shows a demo), Reset to Default (does not change difficulty). Texts in `cz` of en/de/fr. Also this session: shot speed 2x (`SHOT_STEPS`), frame-rate independent loop (`fs`), shorter bomb slow motion (0.9 s), toast hides on aim/shoot (`clearToasts()`).
- Zip 28: menu bug fix. `#sheet` and `#shade` were `position:fixed` (to the screen) while the buttons sit at the bottom of the game, so when the page was scrolled the sheet overlapped the buttons. Now both are `position:absolute` inside `.bubble-game` (max-height in %), and `showSheet()` scrolls the game into view. Tested PC, PC scrolled, phone, tablet.
- Zip 27: round swap button removed on phone too (no `#swap` any more). Swap = tap the Next bubble on the board (bottom left of canvas) or S key.
- Zip 26: yellow Share button next to the blue menu button (bottom right, PC and phone; wrapper `.right` in `Game.astro`). Uses native share sheet (`navigator.share`, text has score); fallback copies link + toast. Texts `share`, `shareText`, `linkCopied` in EN/DE/FR. Tested PC + phone screenshots, no errors.
- Zip 25: PC swap: round swap button hidden when `BIG` (S key still works); the Next bubble on the board is the swap button (pointer cursor + white ring + small swap icon on hover, `inSwap()`, `swapHot`). Swap animation: bubbles jump past each other (`swp`). Menu button uses margin-left:auto so it stays right. Phone keeps the round button.
- Zip 24: aim bug fix. `path()` stopped after `L().aim` steps (800 = 1600 px), so on the tall PC board long wall-bounce shots showed the landing ring in the wrong place. Now easy/medium follow the whole path (cap 6000 steps), hard keeps the short guide and hides the ring if it lands beyond it. Tested: ring = real landing cell, PC and phone.
- Zip 23: bomb slow motion: `dt` (effect speed) drops to 0.3 for ~2 s after a bomb (110 ms hit-stop first, then eases back); pops, falling bubbles, texts and blast use `dt`. Ray flicker is now smooth.
- Zip 22: top always shows at least 3 rows (`turnEnd()` adds rows on top when fewer remain). Bomb impact: white flash, 26 jagged white glow rays, white shockwave ring, white spark streaks, zoom punch (`punch`), board frame flash (`shock()` + `.stage.shock` in game.css), stronger vibration.
- Zip 21: pattern boards (`PATTERNS`, `newBoard()`): heart, diamond, square, star, 3D cube. Used after a cleared board (name popup) and 50% at game start. Shapes all touch the top row (checked: nothing floats); BIG board pads 1 empty cell per side. Texts `patternNames`.
- Zip 20: bomb blast bigger (BOMBR = 3.1 cells) with colorful rainbow rings, rays, fireball core, 44 color particles, stronger shake.
- Swap now also works while a power is loaded: swiping the Next bubble puts the power back and shows the normal bubble (`swap()`).
- UI sizes: Next bubble `NR`=17, power icons `PR`=17 spacing `PSP`=46; selection ring (same style as Next swap ring) on hover/press (`pwHot`) and on the loaded power.
- Theme flash fix: light styles in game.css now keyed on `[data-bs-theme=light] .bubble-game` (set by the inline head script before paint); canvas background comes from `--cv-bg`, set by the same inline head script (no waiting for JS).
- Customize modal (Bootstrap, tabs) now on all devices incl. phone (`if(Modal)`); phone CSS at the end of game.css (@media max-width 799px): near full-screen, sticky scrollable tabs, 1 column, footer buttons full width.
- Customize live preview: while the panel is open the game is paused but `draw()` renders the real board with time frozen (`frozen`, dt=fs=0). Phone modal is a bottom panel (52dvh) so the board stays visible; backdrop almost transparent.
- Perf update: canvas buffer max 2x (was 3-4x), auto LOW mode (`LOW`, shadowBlur forced 0 when frames slow), caps on `fx` (160) and `pops` (14), audio rate-limit + max 20 oscillators, debounced `save()` (`saveNow` on hide), pointermove 12 ms throttle, resize debounce.
- Cooldown update: points system removed. Power icons (bottom HUD) are tapped to load (`pickPower`, `pwHit`), after a shot each recharges (`CD` ms, `cd` left, ticks in `draw()`, paused = frozen), clockwise sweep + seconds in `powerHud()`. Board clear sets one random `cd` to 0. Saved as `cd`.
- Zip 19: power bubbles. Every 1200 points (`STEP`) and on board clear (`powerAt`), the next shot is a big glowing power bubble (`curPower`, `pdot()`): bomb (radius 2.4 cells), color blast (all bubbles of the touched color), lightning (whole row). Resolved in `boom()`, tail of turn moved to `turnEnd()`. 30 pts per bubble, loose bubbles fall. Swap disabled while loaded. Saved in `curPower`, `powerAt`. Texts: `powerReady`, `powerHint`, `powerNames`, plus a sentence in `helpText` (EN/DE/FR). Tested headless, phone and PC, all 3 types, no errors.

## Features
### Gameplay
- Match 3, floating bubbles fall, new rows, infinity mode, game over screen
- Levels easy / medium / hard (`LEVELS`), swap, pause (auto on tab hide), start/continue screen
- Auto-save incl. finished game; best score `rekord` shared by all levels
- Phone/portrait board 10 cols 400x560 LIMIT 13; landscape >=800px 12 cols 480x700 LIMIT 17 (`BIG`, chosen on load)
- Combo streak x1..x5 (`streak`), 12% chance doubles it; popup `+N xM`; HUD score counts up
- Drop bonus: fallen bubbles 20 each (30 each if 5+), times combo; per-bubble and total popups
- Per-bubble value 10+(n-3)*5; streak messages `MSG`
- Fairness: `pick()` prefers exposed colors (after 2 misses the most exposed); near red line new row delayed up to 2 shots (`grace`) and copies colors below
### Look and feel
- Pop, drop, aim path (flowing dots, pulsing rings), trail, cannon, bump, popups, shake, row slide
- Combo glow for 4+: smooth curved links (`spread()`, `link()` with `s0`, `len`, `s`), `halo()`
- Red line `dangerLine()` blinks when bubbles are close
### UI
- No-scroll layout; score/title/high score on top (landscape: left column); board fitted by `fit()`
- Swap bottom left; menu button bottom right opens `#sheet`: Sound, Music, Full screen, Vibration, Volume, Level, Restart (second tap confirms), How to Play. Closes by button, outside tap, Esc/M. Keys P pause, S swap
- Score card: points needed to beat record; record card shows previous record once beaten
- New record: `queueParty()` waits for the shot and score count to finish, `celebrate()` counts the score up, then confetti; stays open until X / Continue / Esc; once per game
- Milestones 1000, 2500, 5000, 10000, then every 5000 (`checkMile()`); badges big shot 10+, combo x5, board clear (`award()`), once per game; non-blocking `toast()`; game over `summary()`
- Not built: score-based levels (owner has not asked for them)
### Audio
- Generated sounds `TONES` (custom paths `SOUNDS`), music loop (`MUSIC` path optional, key `musik`, default on)
- Master gain `bus` x2.5 + compressor; volume `laut`; vibration `vibra`, `BUZZ` (hidden if unsupported)

## Fixed bugs
- Endless loop in `land()` while adding a row
- Aim ring differed from landing cell: shared `cellFor()`, glide via `snap`, release at/below cannon cancels

## Watch out
- No global named `vol` (`play()` has a local `vol`)
- Text only in `src/lib/i18n/`
- `VERSION` = 2: bump only to clear saved games (keeps `rekord`, `stumm`)
- In loops over `grid`, do not push rows inside a `<=grid.length` loop

## Next
- Convert `game.ts` to real TypeScript types and split into modules (later)
- Test on real phone/tablet
- Final name and domain (check TMview, USPTO, IP India)
- SEO (FAQ, share image, sitemap), privacy page, German Impressum
- Deploy on GitHub Pages
- Later: level map with stars, color-blind mode, themes, daily challenge, share, PWA
- Custom sounds in `sounds/` (under `public/sounds/`, path must include the base path on project sites)

- Aiming tick sound removed: `aimSound()` now only aims/clears toasts. `play('aim')` is still used for the score count-up tick in `celebrate()`.

- Falling (dropped) bubbles now pop with sound when they reach the red line (in the `f.fall` branch of the effects loop); before they fell off screen silently.
- Fix: the red-line pop effect is created via `spawn` (pushed after the `fx.filter` in `effects()`), because pushing into `fx` during the filter lost the effect.

- Customize tab names renamed to simple user-need names (en: Looks / Effects / Aim & Controls / Sound & Level / Display; de, fr same idea) in `cz.secs`.

- Customize tabs split like pickerwheel (specific names): Sound / Difficulty / Bubbles / Background / Effects / Aim Guide / Controls / Display (+ Actions = footer buttons). Names in `cz.secs` (9 entries incl. Actions); rows grouped in `Game.astro` (`bubbles, bgs, fx, aimT, ctrlT`). Reduced Motion now sits in Effects; Dark mode, fullscreen, UI scale in Display.

- Vibration setting is shown only on real mobile/touch devices (`CAN_VIB`: navigator.vibrate + touch points + mobile UA). Desktop Chrome has vibrate() but no motor, so it is hidden there.
- Left-Handed Mode row is hidden on mouse-only devices (no touch / no coarse pointer), same idea as vibration.

- Background tab: 6 own wallpapers (CSS gradients `WALL`, bg index 6-11) + "My Image" (index 12): file picked, shrunk to 1000 px JPEG, stored in localStorage `bgimg` (this device only), shown with a light dark overlay (`bgCss()`). Row `#bgimgrow` (Choose / Remove) only visible when My Image is selected. Wallpapers/own image use dark canvas ink even in Light mode (`LC()`).

- Removed the `/languages/` page (component + 3 wrappers) and its nav/footer links. Language switch (EN/DE/FR buttons) removed from the navbar; it now lives only in the footer (current language bold). `navEditions` key is unused now.

- Customize tabs also open on mouse hover (`pointerenter`, mouse only); click/tap still works.

- Aim: mouse outside the canvas (above top / sides) still steers the cannon (window `pointermove`, mouse only; clicks outside do not shoot). Canvas pointermove now aims on every event; before, the 12 ms throttle could drop the last move and leave a stale angle.

- Changelog page `/updates/` (+ `/de/updates/`, `/fr/updates/`): data in `src/lib/changelog.ts` (newest first; add a new object at the TOP with date YYYY-MM-DD, type new/improved/fixed, en/de/fr text). Page `components/pages/Changelog.astro` groups by date and formats the date per language automatically. Linked in navbar + footer (`navUpdates`). Add an entry after every change.

- Navbar restyled like Picker Wheel: brand left, links right with icons, full-height items, hover/active fill + underline, Customize in green accent (`.nav-accent`). `--nav-h` now 64px. CSS at the end of `site.css`.

- Powers redone: Rocket ('row') and Fire ('color') fly straight through the board (`burn()` each step, leave at the top, then `endPierce()` drops loose bubbles). Rocket pops (narrow path, whoosh sound), Fire melts (`melt` fx, wider path, crackle sound). Bomb sticks in its cell, 26-frame fuse (`ball.fuse`), then `boom()`. New noise sounds `fire`, `rocket` in `play()`. Aim preview for Rocket/Fire shows the line to the top without a landing ring. Internal names: bomb / color=fire / row=rocket.
- Rocket flies at 7 substeps/frame, Fire at 5 (normal shot and Bomb: `SHOT_STEPS` = 12), so the effects are readable.

- Start rows: all levels start with 7 rows (`LEVELS.*.rows`), and `turnEnd()` refills from the top so the board always has at least 7 rows (was 3).
- Lightning bubble: every turn 20% chance (`BOLTP`) that one bubble gets a ⚡ flag (row.z = Set of columns, like gold row.g; one at a time, saved as `bolt`). The moment a shot lands next to it, `zap()` pops every bubble of its color in its row and its column (column = same x band), loose bubbles fall, `blast:'bolt'` cross-lightning fx.
- Every popped bubble now shows its own '+value' text (match, bomb/fire/rocket, lightning; dropped bubbles already did). `pops` cap raised 14 -> 40.
- Per-bubble '+value' texts live 120 frames (~2 s, `life:120`, full opacity first 60%, then fade, slow rise); other texts keep 55. `texts()` reads `p.life`.
