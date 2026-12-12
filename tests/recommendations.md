# Recommendation test pack

This is the recommended set of checks for the 1Panel theme. The automated
runner (`tests/run-tests.mjs`) enforces the ones marked **automated**; the rest
are review checks for a human before merging.

Run everything with:

```sh
npm test          # or: node tests/run-tests.mjs
```

CI runs the same pack on pushes to `master` / `1panel-theme` and on pull
requests (`.github/workflows/ci.yml`).

## 1. Completeness — nothing missing

| Recommendation | Why | Enforced by |
| --- | --- | --- |
| Theme metadata, skin, palette, dock, vendored runtime, preview, docs and release files all exist | A missing asset leaves Webmin with a broken page | automated: *all required files exist* |
| Vendored Vue/Vuetify/MDI files are non-empty and are the expected format | Truncated or wrong files silently break the dock/icons | automated: *vendored assets are non-empty and plausible* |
| Every local preview reference resolves | Dead links in the preview hide regressions | automated: *preview loads real theme CSS and assets resolve* |
| README screenshots exist | Broken images make the repo look unfinished | automated: *README screenshots resolve* |

## 2. Correctness — no errors

| Recommendation | Why | Enforced by |
| --- | --- | --- |
| `authentic-init.pl` and `tconfig-lib.pl` compile | A syntax error takes the whole theme down | automated: *Perl syntax* |
| `1panel.js`, the version script and the test runner parse | Syntax errors stop the dock from mounting | automated: *JavaScript syntax* |
| `theme.info` keeps `desc`, `bootstrap=3`, `spa=1` and a semver-ish version | Webmin uses these fields to load and cache the theme | automated: *theme.info metadata* |
| `embed_1panel_css` / `embed_1panel_js` are defined and called; the palette is registered | The skin must actually load | automated: *Authentic Theme wiring* |
| “One Theme (Blue)” is selectable in Theme Configuration | The palette entry must be reachable | automated: *Theme Configuration palette option* |
| Preview loads Vue before Vuetify before the dock | Reversed order breaks the dock | automated: *preview script order* |

## 3. Isolation — do not break upstream

| Recommendation | Why | Enforced by |
| --- | --- | --- |
| Vuetify CSS is **never** linked into the document | Its `*{margin:0;padding:0}` reset breaks Bootstrap 3 | automated: *no Vuetify reset leaked into the page skin* + wiring check |
| The dock lives in a Shadow DOM | Keeps Vuetify’s CSS and globals out of Webmin | automated: *Quick Launch uses Shadow DOM isolation* |
| The dock host is viewport-sized and click-through | Prevents focus-scroll and blocked clicks | automated: *dock host is viewport-sized and click-through* |
| The skin is additive (two embed hooks only) | Upstream updates stay mergeable | automated wiring check + review |

## 4. Compatibility

| Recommendation | Why | Enforced by |
| --- | --- | --- |
| Light and dark modes both work (`data-bgs="nightRider"`) | Authentic Theme users expect the palette switch | automated: *1Panel design tokens and motion* (dark rule) + visual review |
| Collapsed navigation still collapses | The 1Panel sidebar must not override the toggle reveal | automated: *1Panel design tokens and motion* (no zero-width override) + visual review |
| Login page is styled | The first screen should match the panel | automated: *1Panel design tokens and motion* (login rule) |
| `prefers-reduced-motion` is respected | Accessibility for motion-sensitive users | automated: *1Panel design tokens and motion* |
| No CDN dependency at runtime | Air-gapped servers must still render | automated: *skin and palette are offline-only* |
| MDI icons load inside the shadow root | Otherwise the dock shows tofu squares | automated vendored-asset check + visual review |

## 5. Accessibility

| Recommendation | Why | Enforced by |
| --- | --- | --- |
| Quick Launch button has an `aria-label` and `aria-expanded` | Screen-reader users need a name and state | automated: *dock is keyboard accessible* |
| `Ctrl/⌘ + K` opens and `Escape` closes the dock | Keyboard-only navigation | automated: *dock is keyboard accessible* |
| Search field has an accessible label | The placeholder is not a label | automated: *dock is keyboard accessible* |
| Focus never scrolls the page unexpectedly | The fixed dock must not yank the viewport | automated: *dock host is viewport-sized and click-through* + manual check |

## 6. Security and hygiene

| Recommendation | Why | Enforced by |
| --- | --- | --- |
| No secrets or tokens in tracked theme files | Prevents credential leaks | automated: *no secrets in tracked theme files* |
| No `debugger` / debug overlays left behind | Debug code must not ship | automated: *Quick Launch uses Shadow DOM isolation* + preview check |
| Vendored libraries keep their MIT attribution | License compliance | automated: *license attribution* |
| No remote code execution or `curl \| bash` in workflows | CI must stay auditable | review |

## 7. Release

| Recommendation | Why | Enforced by |
| --- | --- | --- |
| `semantic-release` config includes analyzer, notes, changelog, exec, git and GitHub plugins | A release must create notes, tags and a GitHub release | automated: *semantic-release configuration* |
| `theme.info` and `package.json` versions stay aligned | Webmin cache-busting and release tags must agree | automated: *version sync keeps theme.info and package.json aligned* |
| CI runs the test pack on PRs | Prevents regressions before merge | automated: *semantic-release configuration* (workflow check) |
| Release runs on `master` only | Feature branches must not publish | review + workflow config |

## 8. Manual review checklist (not automated)

- Open `preview/` in a browser at 1440px, 1024px and 375px wide.
- Toggle dark mode and confirm text contrast, borders and shadows.
- Open Quick Launch with the button and with `Ctrl/⌘ + K`; search a module and press Enter.
- Collapse the sidebar and confirm the content reflows to full width.
- Install on a real Webmin/Usermin instance and confirm:
  - the theme appears as **One Theme** in Webmin Configuration;
  - module pages render (File Manager, Terminal, Users, Network, Package Updates);
  - no console errors and no Bootstrap spacing regressions.
- Check the login page in both light and dark modes.
