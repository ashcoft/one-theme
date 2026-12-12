## Contents
* [Changelog](https://github.com/webmin/authentic-theme/blob/master/CHANGELOG.md)
* [Download![](https://authentic-theme.com/media/icons/download-23x14.png)](https://github.com/webmin/authentic-theme/releases)
* [About](#about)
* [FAQ](#faq)
* [Development](#development)
* [Donate![](https://authentic-theme.com/media/icons/heart-23x15.png)](https://github.com/webmin/authentic-theme#donate)
* [License](#license)

## One Theme

This fork of **Authentic Theme** re-skins Webmin/Usermin with the visual language of [1Panel](https://github.com/1Panel-dev/1Panel): a blue accent (`#005eeb`), a light "card menu" sidebar, white content cards with 12px radii, soft blue-tinted shadows and gentle motion. A **Vue 3 + Vuetify 3 Quick Launch** palette is layered on top as a progressive enhancement.

| Light | Quick Launch | Dark |
| --- | --- | --- |
| ![Light dashboard](docs/preview-light.png) | ![Quick Launch](docs/preview-quick-launch.png) | ![Dark dashboard](docs/preview-dark.png) |

### What is new

* **1Panel skin** — `unauthenticated/css/1panel/1panel.css`
  * blue primary palette, `#f4f4f4` workspace, white cards and `#f2f2f2` borders
  * card-style sidebar items with a blue active bar (the 1Panel signature)
  * restyled tables, forms, buttons, tabs, dropdowns, modals, tooltips and scrollbars
  * staggered menu entrance, page fade/slide-in, hover lift, button ripple and skeleton shimmer
  * full dark mode driven by Authentic Theme's `data-bgs="nightRider"` switch
  * login page restyle with a soft blue gradient and glass card
* **Quick Launch palette** — `unauthenticated/js/1panel/1panel.js`
  * Vue 3 + Vuetify 3 command palette, opened with the floating button or `Ctrl/⌘ + K`
  * searches every module rendered in the sidebar, keeps recent modules in `localStorage`
  * quick-action chips, live clock, ripple and expand transitions
  * rendered inside a **Shadow DOM** so Vuetify's global CSS reset cannot disturb Webmin's Bootstrap layout
* **One Theme palette entry** — `unauthenticated/css/palettes/1panel.min.css` (selectable as "One Theme (Blue)" in Theme Configuration)

Vendored runtime assets live next to the skin: Vue `3.5.47`, Vuetify `3.13.8` and Material Design Icons `7.4.47`. No CDN access is required at runtime.

### Install

1. Copy this repository into a Webmin theme directory, for example:
   ```sh
   sudo cp -a . /usr/libexec/webmin/authentic-theme
   ```
2. In Webmin open **Webmin Configuration → Webmin Themes**, select **One Theme**, and save.
3. Optionally set **Navigation color** to **One Theme (Blue)** in **Theme Configuration** (`tconfig.cgi`).

### Preview without Webmin

A static preview that reuses the real Authentic Theme bundle is included:

```sh
python3 -m http.server 12000
# then open http://localhost:12000/preview/
```

### How the skin is wired

`authentic-init.pl` loads `unauthenticated/css/1panel/1panel.css` for every full page (see `embed_1panel_css`) and adds Vue/Vuetify plus `1panel.js` with `defer` (see `embed_1panel_js`). The `1panel` navigation colour is registered in `authentic-init.pl` and `tconfig-lib.pl`.

> The upstream theme is unchanged apart from these additive hooks, so Authentic Theme updates can be merged as usual.

### Testing and releases

```sh
npm test          # or: node tests/run-tests.mjs
```

The test pack is zero-dependency and currently runs **21 checks**: required files and vendored assets, Perl/JavaScript syntax, theme metadata and Authentic Theme wiring, CSS tokens/motion/dark mode, no Vuetify reset leakage, Shadow DOM isolation, offline-only assets, preview asset resolution and script order, accessibility, secret scanning, license attribution and semantic-release configuration. `tests/recommendations.md` lists the full recommendation checklist (automated and manual).

Releases are automated with [semantic-release](https://github.com/semantic-release/semantic-release) on `master`:

* **CI** — `.github/workflows/ci.yml` runs the test pack on pushes and pull requests.
* **Release** — `.github/workflows/release.yml` runs semantic-release, regenerates `RELEASE_NOTES.md`, updates `theme.info` and `package.json` via `scripts/sync-theme-version.mjs`, and creates a GitHub release.
* Use Conventional Commits (`feat:`, `fix:`, `chore:`, …). A baseline tag `v26.80.0` is already in place.

Each release attaches a Webmin theme package:

* `authentic-theme-<version>.wbt.gz` — install via **Webmin Configuration → Webmin Themes → Install theme**.
* `authentic-theme-<version>.wbt.gz-sig.asc` — optional PGP signature.

Build the package locally with `npm run build:package`. Signing is enabled by adding a `GPG_PRIVATE_KEY` repository secret (ASCII-armored private key) and, if needed, `GPG_PASSPHRASE`.

## About
**Authentic Theme** is modern, ultrafast single-page application for [Webmin/](https://github.com/webmin/webmin)[Usermin](https://github.com/webmin/usermin) that is made with _love_. Managing servers, operating systems and applications has never been so easy.

<p align="center">
  <a href="https://webmin.com/screenshots/?theme=light#gh-light-mode-only" target="_blank">
    <img width="1440" alt="Dashboard screenshot" src="https://github.com/user-attachments/assets/a01d0a78-4130-4665-9284-814955ae1c97">
  </a>
  <a href="https://webmin.com/screenshots/?theme=dark#gh-dark-mode-only" target="_blank">
    <img width="1440" alt="Dashboard screenshot" src="https://github.com/user-attachments/assets/da4b90a0-c002-4e10-8b34-5acb251bbec9">
  </a>
</p>

### Features
* Configurable theme options using _Webmin_/_Usermin_ UI, with ability to embed user logos and custom styles
* Hotkeys and favorites for quicker access
* Notification slider for instant access to pushed system messages
* Extended support for _File Manager_ and _ConfigServer Security & Firewall_ modules
* Code highlight when viewing and editing files
* Drop-down interface for both _Terminal_ and _Command Shell_ module

### Requirements
* Webmin _2.020+_ (required), Usermin _1.861+_ (optional), Virtualmin _7.5+_ (optional), Cloudmin _9.7+_ (optional)

## FAQ

### How to update _Authentic_ Theme manually?
Go to theme configuration and hit _Force update theme_ button to install either _stable_ or _development_ version of the theme.

### How to update _Authentic_ Theme automatically?
The theme has built-in feature to notify administrative users to install updates. To enable this feature, turn on _Check for Authentic Theme updates_ in theme configuration.

### How to show beta updates notifications for the theme?
Go to theme configuration folder under Webmin, create/find _config_ file, open it and add/change the value from _0_ to _1_ for _beta_updates_ option.

### How do I customize the theme?
Theme has configurable options. There, as well, you can upload custom _logos_ and code custom _styles.css_, _scripts.js_ and _scripts.pl_.

### How do I execute shell command using search field?
Type `!` in search, followed by your command. Example: `!ls /root`. It's required to have _Terminal_ or _Command Shell_ module available.

## Extended support for bundled/third-party modules

### _File Manager_
Theme has great support for this module, by adding numerous must-have features, which enables you to use _File Manager_ just as normal desktop browser.

### _ConfigServer Security & Firewall_
Theme only re-renders this module and adds support for code highlight, when editing files manually.

## Development
### Lead developer
* [Ilia Rostovtsev](https://github.com/iliajie)

### Contributions

#### Code
* [Jamie Cameron](https://github.com/jcameron)
* [Joe Cooper](https://github.com/swelljoe)

#### Translations
* [Pierre Wozniak](https://github.com/pwozniak89) (French)
* [Maicol Battistini](https://github.com/maicol07) (Italian)
* [Richard van Laak](https://github.com/Rvanlaak) (Dutch)
* [Michał Pawlik](https://github.com/majk-p) (Polish)
* [Kay Marquardt](https://github.com/gnadelwartz), [Michael Keck](https://github.com/mkkeck) (German)
* [Silviu-Ionut Radu](https://github.com/sealview) (Romanian)
* [David Canalias](https://github.com/diathesaron) (Catalan)
* [Sopor](https://github.com/Sopor-) (Swedish)
* [7stars](https://github.com/7starsone) (Spanish, French, Portuguese)
* [miyorineko](https://github.com/miyorineko), [dreista](https://github.com/Dreista) (Chinese)
* [jlndk](https://github.com/jlndk) (Danish)
* [stuchy3](https://github.com/stuchy3) (Czech)
* [Samsul Ma'arif](https://github.com/samsulmaarif) (Indonesian)
* [Adalen Vladi](https://github.com/adalenv) (Albanian)
* Stein-Aksel Basma, [Kjetil Elde](https://github.com/w00p) (Norwegian)
* [Kosugikun](https://github.com/kosugikun) (Japanese)

## Donate
 It takes countless hours to develop and maintain this project. Donations show appreciation. Your donation would help me to pay my bills and _excite future development_.

<a href="https://www.paypal.com/donate/?hosted_button_id=NM3ZRVZTQV39E">![](https://user-images.githubusercontent.com/4426533/226430276-086c5d38-597c-46b0-85d9-4b431e571086.png)</a>

### Bitcoin (BTC)
*bc1q3tzz9a5nkrppcmc6tallvlpvavyfh6hljdtucy*

### Ethereum (ETH)
*0x044CF9EEE22388c59d2813126bF11513C158b010*

### Litecoin (LTC)
*ltc1qwgqxupqnpk7ttug9x7r84xmuf9ecck90scn8yp*

### The Open Network (TON)
*UQBUGLcioULfX2N3F-JIr5KTtJ3LKi1pSC20HWqzec7xDOMC*

## License

**Authentic Theme** is released under the [MIT License](https://github.com/webmin/authentic-theme/blob/master/LICENSE).
