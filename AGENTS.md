# One Theme for Webmin — repository notes

This repository is a fork of [`webmin/authentic-theme`](https://github.com/webmin/authentic-theme)
that adds a 1Panel-inspired skin and a Vue 3 + Vuetify 3 Quick Launch palette.

## Layout

| Path | Purpose |
| --- | --- |
| `unauthenticated/css/1panel/1panel.css` | The 1Panel page skin (tokens, sidebar, cards, tables, forms, buttons, motion, dark mode, login). |
| `unauthenticated/css/1panel/vuetify.min.css` | Vuetify 3 CSS, loaded **only inside the dock's Shadow DOM**. |
| `unauthenticated/css/1panel/mdi.css` + `fonts/` | Material Design Icons webfont for Vuetify icons. |
| `unauthenticated/css/palettes/1panel.min.css` | Optional palette for `data-theme="1panel"`. |
| `unauthenticated/js/1panel/1panel.js` | Quick Launch app (Vue 3 + Vuetify 3, Shadow DOM isolated). |
| `unauthenticated/js/1panel/vue.global.prod.js` | Vue 3.5.47 global build (vendored). |
| `unauthenticated/js/1panel/vuetify.min.js` | Vuetify 3.13.8 UMD build (vendored). |
| `preview/index.html` | Static preview that reuses the real Authentic Theme bundle. |
| `docs/preview-*.png` | Screenshots used by the README. |

## Wiring

* `authentic-init.pl` — `embed_1panel_css()` prints the page skin link; `embed_1panel_js()` prints the three deferred scripts. Called from `embed_header()` and the login head.
* `authentic-init.pl` — `get_theme_color()` includes the `1panel` colour.
* `tconfig-lib.pl` — `settings_get_select_navigation_color()` exposes **One Theme (Blue)**.
* `theme.info` — `desc`/`longdesc` identify the fork.

Keep upstream files otherwise untouched so `git merge upstream/master` stays clean.

## Important constraints

* **Never load Vuetify's CSS into the document.** It contains `*{margin:0;padding:0}` and other resets that break Authentic Theme's Bootstrap 3 layout. The Quick Launch app attaches a Shadow DOM and links the Vuetify/MDI/skin CSS inside it.
* The dock host (`#at1p-dock`) is set to `position:fixed; inset:0; pointer-events:none` inline in JS. The inner `.at1p-dock-inner` is `position:absolute; right/bottom`. Do **not** prefix those rules with `#at1p-dock` — inside the shadow tree there is no such ancestor, so the rules would not match.
* MDI `@font-face` is declared both in `1panel.css` (document) and `mdi.css` (shadow). Keep the document declaration so the font is registered for the whole document.

## Verify

```sh
npm test                       # zero-dependency test pack (21 checks)
node tests/run-tests.mjs       # same thing
node --check unauthenticated/js/1panel/1panel.js
perl -c authentic-init.pl
perl -c tconfig-lib.pl
python3 -m http.server 12000   # open /preview/
```

The preview is a static harness only; the real target is Webmin/Usermin.

`tests/recommendations.md` is the recommended checklist (automated + manual).
Keep the automated checks passing when changing the skin, the dock or the
release configuration.

## Release

Semantic-release runs on `master` via `.github/workflows/release.yml`.

* `.releaserc.json` — analyzer (Conventional Commits, patch fallback), notes,
  `RELEASE_NOTES.md`, version sync, git commit and GitHub release.
* `scripts/sync-theme-version.mjs` — updates `theme.info` and `package.json`
  to the next version (Webmin's `theme_version()` accepts `x.y.z`).
* Baseline tag `v26.80.0` is already pushed so the first release starts from
  the theme's current version.
* The release workflow needs `contents: write` (set in the workflow) and uses
  the default `GITHUB_TOKEN`.
* `scripts/build-theme-package.mjs` builds
  `dist/authentic-theme-<version>.wbt.gz` with a top-level `authentic-theme/`
  directory and excludes dev files (`tests`, `preview`, `docs`, `scripts`,
  `package.json`, `.github`, …).
* `@semantic-release/github` uploads `dist/authentic-theme-*.wbt.gz*`.
* Signing is optional: set `GPG_PRIVATE_KEY` (ASCII-armored private key) and,
  if needed, `GPG_PASSPHRASE`. The signature is written as
  `<package>-sig.asc`.
* `dist/` is gitignored and never committed.

Use Conventional Commit messages (`feat:`, `fix:`, `chore:`, …) for meaningful
release notes; any untyped commit still produces a patch release.
