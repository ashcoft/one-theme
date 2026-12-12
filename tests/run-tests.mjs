#!/usr/bin/env node
/*
 * 1Panel Theme test pack.
 *
 * Zero-dependency checks that guard the things most likely to break when the
 * skin, the Vue/Vuetify dock or the upstream theme changes:
 *
 *   - required files and vendored assets
 *   - Perl and JavaScript syntax
 *   - theme metadata and Authentic Theme wiring
 *   - CSS tokens / dark mode / motion, and no Vuetify reset leakage
 *   - Shadow DOM isolation and offline-only assets
 *   - preview asset resolution and script order
 *   - semantic-release configuration
 *
 * Run with: node tests/run-tests.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const results = [];
let failed = 0;

function abs(rel) {
  return path.join(root, rel);
}

function exists(rel) {
  return fs.existsSync(abs(rel));
}

function read(rel) {
  return fs.readFileSync(abs(rel), "utf8");
}

function check(name, fn) {
  try {
    const detail = fn();
    results.push({ name, ok: true, detail });
  } catch (err) {
    failed += 1;
    results.push({ name, ok: false, detail: err.message });
  }
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function assertIncludes(haystack, needle, label) {
  assert(haystack.includes(needle), `${label || "value"} is missing ${JSON.stringify(needle)}`);
}

function assertNotIncludes(haystack, needle, label) {
  assert(!haystack.includes(needle), `${label || "value"} must not contain ${JSON.stringify(needle)}`);
}

function findBinary(candidates) {
  for (const p of candidates) if (fs.existsSync(p)) return p;
  return null;
}

const PERL = findBinary([
  "/usr/bin/perl",
  "/usr/local/bin/perl",
  "/bin/perl",
  "/opt/homebrew/bin/perl",
  "/opt/local/bin/perl",
  process.env.HOME ? path.join(process.env.HOME, ".asdf/shims/perl") : null,
  process.env.HOME ? path.join(process.env.HOME, ".plenv/shims/perl") : null
].filter(Boolean));
const TAR = findBinary(["/usr/bin/tar", "/bin/tar", "/usr/local/bin/tar"]);
const SAFE_ENV = {
  ...process.env,
  PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
};

/* ------------------------------------------------------------------ */
/* 1. Required files                                                   */
/* ------------------------------------------------------------------ */

const required = [
  "theme.info",
  "config",
  "authentic-init.pl",
  "tconfig-lib.pl",
  "LICENSE",
  "README.md",
  "unauthenticated/css/1panel/1panel.css",
  "unauthenticated/css/1panel/vuetify.min.css",
  "unauthenticated/css/1panel/mdi.css",
  "unauthenticated/css/1panel/fonts/materialdesignicons-webfont.woff2",
  "unauthenticated/css/palettes/1panel.min.css",
  "unauthenticated/js/1panel/1panel.js",
  "unauthenticated/js/1panel/vue.global.prod.js",
  "unauthenticated/js/1panel/vuetify.min.js",
  "preview/index.html",
  "preview/preview.js",
  "docs/preview-light.png",
  "docs/preview-quick-launch.png",
  "docs/preview-dark.png",
  "package.json",
  ".releaserc.json",
  "RELEASE_NOTES.md",
  "scripts/sync-theme-version.mjs",
  "scripts/build-theme-package.mjs",
  ".github/workflows/ci.yml",
  ".github/workflows/release.yml"
];

check("all required files exist", () => {
  const missing = required.filter((f) => !exists(f));
  assert(missing.length === 0, `missing: ${missing.join(", ")}`);
  return `${required.length} files`;
});

/* ------------------------------------------------------------------ */
/* 2. Vendored assets                                                  */
/* ------------------------------------------------------------------ */

check("vendored assets are non-empty and plausible", () => {
  const vue = read("unauthenticated/js/1panel/vue.global.prod.js");
  const vuetify = read("unauthenticated/js/1panel/vuetify.min.js");
  const vuetifyCss = read("unauthenticated/css/1panel/vuetify.min.css");
  const mdi = read("unauthenticated/css/1panel/mdi.css");
  const font = fs.readFileSync(abs("unauthenticated/css/1panel/fonts/materialdesignicons-webfont.woff2"));

  assertIncludes(vue, "vue v3.", "Vue build");
  assertIncludes(vuetify, "Vuetify v3.", "Vuetify build");
  assertIncludes(vuetifyCss, ".v-application", "Vuetify CSS");
  assertIncludes(mdi, "Material Design Icons", "MDI CSS");
  assert(font.length > 100000, "MDI woff2 looks too small");
  assert(font.slice(0, 4).toString() === "wOF2", "MDI font is not WOFF2");
  return `vue=${vue.length}B vuetify=${vuetify.length}B font=${font.length}B`;
});

/* ------------------------------------------------------------------ */
/* 3. Syntax                                                           */
/* ------------------------------------------------------------------ */

check("JavaScript syntax", () => {
  const files = [
    "unauthenticated/js/1panel/1panel.js",
    "scripts/sync-theme-version.mjs",
  "scripts/build-theme-package.mjs",
    "tests/run-tests.mjs"
  ];
  for (const f of files) {
    const r = spawnSync(process.execPath, ["--check", abs(f)], { encoding: "utf8", env: SAFE_ENV });
    assert(r.status === 0, `${f}: ${r.stderr.trim()}`);
  }
  return `${files.length} files`;
});

check("Perl syntax", () => {
  if (!PERL) return "SKIPPED: perl not found (Perl syntax not verified)";
  for (const f of ["authentic-init.pl", "tconfig-lib.pl"]) {
    const r = spawnSync(PERL, ["-c", abs(f)], { encoding: "utf8", env: SAFE_ENV });
    assert(r.status === 0, `${f}: ${(r.stderr || r.stdout).trim()}`);
  }
  return "2 files";
});

/* ------------------------------------------------------------------ */
/* 4. Theme metadata and wiring                                        */
/* ------------------------------------------------------------------ */

check("theme.info metadata", () => {
  const info = read("theme.info");
  assertIncludes(info, "desc=One Theme", "theme.info");
  assertIncludes(info, "bootstrap=3", "theme.info");
  assertIncludes(info, "spa=1", "theme.info");
  const version = (info.match(/^version=(.+)$/m) || [])[1];
  assert(version && /^\d+\.\d+(\.\d+)?$/.test(version.trim()), `unexpected version: ${version}`);
  return `version ${version.trim()}`;
});

check("Authentic Theme wiring", () => {
  const init = read("authentic-init.pl");
  assertIncludes(init, "sub embed_1panel_css", "authentic-init.pl");
  assertIncludes(init, "sub embed_1panel_js", "authentic-init.pl");
  assertIncludes(init, "'1panel' => '#0049bd'", "get_theme_color");

  const cssCalls = (init.match(/embed_1panel_css\(\);/g) || []).length;
  const jsCalls = (init.match(/embed_1panel_js\(\);/g) || []).length;
  assert(cssCalls >= 3, `embed_1panel_css should be called for header + login, found ${cssCalls}`);
  assert(jsCalls >= 1, "embed_1panel_js is not called");

  const cssBlock = init.slice(
    init.indexOf("sub embed_1panel_css"),
    init.indexOf("sub embed_1panel_js")
  );
  assertNotIncludes(cssBlock, "vuetify.min.css", "document CSS hook");
  assertNotIncludes(cssBlock, "mdi.css", "document CSS hook");
  assertIncludes(cssBlock, "1panel.css", "document CSS hook");

  const jsBlock = init.slice(
    init.indexOf("sub embed_1panel_js"),
    init.indexOf("sub embed_background")
  );
  assertIncludes(jsBlock, "vue.global.prod.js", "JS hook");
  assertIncludes(jsBlock, "vuetify.min.js", "JS hook");
  assertIncludes(jsBlock, "1panel.js", "JS hook");
  assertIncludes(jsBlock, "defer", "JS hook");
  return `${cssCalls} CSS calls, ${jsCalls} JS call`;
});

check("Theme Configuration palette option", () => {
  const tconfig = read("tconfig-lib.pl");
  assertIncludes(tconfig, 'value="1panel"', "tconfig-lib.pl");
  assertIncludes(tconfig, "One Theme (Blue)", "tconfig-lib.pl");
  return "registered";
});

/* ------------------------------------------------------------------ */
/* 5. Skin CSS                                                         */
/* ------------------------------------------------------------------ */

check("1Panel design tokens and motion", () => {
  const css = read("unauthenticated/css/1panel/1panel.css");
  assertIncludes(css, "--p-primary: #005eeb", "tokens");
  assertIncludes(css, "--p-bg: #f4f4f4", "tokens");
  assertIncludes(css, "@keyframes at1p-page-in", "motion");
  assertIncludes(css, "@keyframes at1p-ripple", "motion");
  assertIncludes(css, "prefers-reduced-motion", "accessibility");
  assertIncludes(css, 'html[data-bgs="nightRider"]', "dark mode");
  assertIncludes(css, "body.session_login", "login page");
  assertNotIncludes(css, 'html[data-navigation-collapsed="1"] #sidebar', "collapsed navigation override");
  assertIncludes(css, "#sidebar ul.navigation > li.active", "sidebar active state");
  assertIncludes(css, ".at1p-panel", "dock panel");
  return "tokens + motion + dark + login";
});

check("no Vuetify reset leaked into the page skin", () => {
  const css = read("unauthenticated/css/1panel/1panel.css");
  assertNotIncludes(css, "*{margin:0", "1panel.css");
  assertNotIncludes(css, "* { margin: 0", "1panel.css");
  return "clean";
});

check("skin and palette are offline-only", () => {
  const patterns = [
    /url\(\s*["']?https?:\/\//i,
    /@import\s+(?:url\()?["']?https?:\/\//i,
    /(?:src|href)=["']https?:\/\//i,
    /fetch\(\s*["']https?:\/\//i
  ];
  for (const f of [
    "unauthenticated/css/1panel/1panel.css",
    "unauthenticated/css/palettes/1panel.min.css",
    "unauthenticated/js/1panel/1panel.js",
    "preview/index.html"
  ]) {
    const text = read(f);
    for (const pattern of patterns) {
      assert(!pattern.test(text), `${f} loads a remote resource (${pattern})`);
    }
  }
  return "no remote CSS/JS/HTML resources";
});

check("1Panel palette file", () => {
  const css = read("unauthenticated/css/palettes/1panel.min.css");
  assertIncludes(css, 'html[data-theme="1panel"]', "palette");
  assertIncludes(css, "#005eeb", "palette");
  return "ok";
});

check("menus preserve upstream toggling", () => {
  const css = read("unauthenticated/css/1panel/1panel.css");
  assertIncludes(css, "#sidebar ul.sub > li > a", "submenu");
  assertIncludes(css, ".dropdown-menu", "dropdowns");
  assertIncludes(css, ".nav-tabs", "tabs");
  assertNotIncludes(css, "#sidebar ul.sub {\n  display: none", "submenu hidden");
  assertNotIncludes(css, ".dropdown-menu {\n  display: none", "dropdown hidden");
  const js = read("unauthenticated/js/1panel/1panel.js");
  assertIncludes(js, "open: false", "dock menu state");
  assertIncludes(js, "onDocumentPointer", "dock outside click");
  return "submenu + dropdown + tabs + dock";
});

/* ------------------------------------------------------------------ */
/* 6. Vue / Vuetify dock                                               */
/* ------------------------------------------------------------------ */

check("Quick Launch uses Shadow DOM isolation", () => {
  const js = read("unauthenticated/js/1panel/1panel.js");
  assertIncludes(js, "attachShadow", "1panel.js");
  assertIncludes(js, "createVuetify", "1panel.js");
  assertIncludes(js, "collectModules", "1panel.js");
  assertIncludes(js, "metaKey", "1panel.js");
  assertIncludes(js, "localStorage", "1panel.js");
  assertIncludes(js, "vuetify.min.css", "1panel.js");
  assertIncludes(js, "mdi.css", "1panel.js");
  assertNotIncludes(js, "app._instance", "1panel.js");
  assertNotIncludes(js, "debugger", "1panel.js");
  return "shadow root + Vuetify + Ctrl/Cmd+K";
});

check("dock is keyboard accessible", () => {
  const js = read("unauthenticated/js/1panel/1panel.js");
  assertIncludes(js, 'aria-label="Open Quick Launch"', "dock");
  assertIncludes(js, "aria-expanded", "dock");
  assertIncludes(js, 'aria-label="Search Webmin modules"', "dock");
  assertIncludes(js, 'e.key === "Escape"', "dock");
  assertIncludes(js, "metaKey", "dock");
  return "aria + Ctrl/Cmd+K + Escape";
});

check("dock host is viewport-sized and click-through", () => {
  const js = read("unauthenticated/js/1panel/1panel.js");
  assertIncludes(js, "position:fixed", "dock host");
  assertIncludes(js, "pointer-events:none", "dock host");
  const css = read("unauthenticated/css/1panel/1panel.css");
  assertIncludes(css, ".at1p-dock-inner", "dock inner");
  assertIncludes(css, "pointer-events: auto", "dock inner");
  return "ok";
});

/* ------------------------------------------------------------------ */
/* 7. Preview                                                          */
/* ------------------------------------------------------------------ */

check("preview loads real theme CSS and assets resolve", () => {
  const html = read("preview/index.html");
  assertIncludes(html, "../unauthenticated/css/bundle.min.css", "preview");
  assertIncludes(html, "../unauthenticated/css/1panel/1panel.css", "preview");
  assertNotIncludes(html, "vuetify.min.css", "preview (must stay in Shadow DOM)");
  assertNotIncludes(html, "setTimeout(function(){", "preview (debug leftover)");
  assert(exists("preview/preview.js"), "preview/preview.js is missing");
  assert(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), "preview has an inline <script>");
  assert(!/\son[a-z]+=/i.test(html), "preview has inline event handlers");

  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((u) => u.startsWith("../"));
  for (const ref of refs) {
    const rel = path.normalize(path.join("preview", ref));
    assert(exists(rel), `preview reference does not resolve: ${ref}`);
  }
  return `${refs.length} local references`;
});

check("preview script order is Vue -> Vuetify -> dock", () => {
  const html = read("preview/index.html");
  const vue = html.indexOf("vue.global.prod.js");
  const vuetify = html.indexOf("vuetify.min.js");
  const dock = html.indexOf("1panel.js");
  assert(vue !== -1 && vuetify !== -1 && dock !== -1, "preview is missing a runtime script");
  assert(vue < vuetify && vuetify < dock, "preview scripts are out of order");
  return "ok";
});

/* ------------------------------------------------------------------ */
/* 8. Documentation and release                                        */
/* ------------------------------------------------------------------ */

check("README screenshots resolve", () => {
  const readme = read("README.md");
  for (const img of ["docs/preview-light.png", "docs/preview-quick-launch.png", "docs/preview-dark.png"]) {
    assertIncludes(readme, img, "README");
    assert(exists(img), `missing screenshot ${img}`);
  }
  return "3 screenshots";
});

check("no secrets in tracked theme files", () => {
  const files = [
    "unauthenticated/js/1panel/1panel.js",
    "unauthenticated/css/1panel/1panel.css",
    "authentic-init.pl",
    "tconfig-lib.pl",
    "preview/index.html",
  "preview/preview.js",
    "package.json",
    ".releaserc.json",
    ".github/workflows/ci.yml",
    ".github/workflows/release.yml"
  ];
  const patterns = [
    /ghp_[A-Za-z0-9]{20,}/,
    /github_pat_[A-Za-z0-9_]{20,}/,
    /AKIA[0-9A-Z]{16}/,
    /BEGIN (?:RSA|OPENSSH|EC) PRIVATE KEY/,
    /xox[baprs]-[A-Za-z0-9-]{10,}/
  ];
  for (const f of files) {
    const text = read(f);
    for (const pattern of patterns) {
      assert(!pattern.test(text), `${f} looks like it contains a secret (${pattern})`);
    }
  }
  return `${files.length} files scanned`;
});

check("license attribution", () => {
  const license = read("LICENSE");
  assertIncludes(license, "MIT", "LICENSE");
  const vue = read("unauthenticated/js/1panel/vue.global.prod.js");
  const vuetify = read("unauthenticated/js/1panel/vuetify.min.js");
  assertIncludes(vue, "@license MIT", "Vue");
  assertIncludes(vuetify, "MIT License", "Vuetify");
  return "MIT";
});

check("semantic-release configuration", () => {
  const pkg = JSON.parse(read("package.json"));
  assert(pkg.scripts && pkg.scripts.test && pkg.scripts.release, "package.json scripts");
  const rc = JSON.parse(read(".releaserc.json"));
  assert(Array.isArray(rc.branches) && rc.branches.includes("master"), "release branch");
  const plugins = JSON.stringify(rc.plugins);
  for (const plugin of [
    "@semantic-release/commit-analyzer",
    "@semantic-release/release-notes-generator",
    "@semantic-release/changelog",
    "@semantic-release/exec",
    "@semantic-release/git",
    "@semantic-release/github"
  ]) {
    assertIncludes(plugins, plugin, ".releaserc.json");
  }
  assertIncludes(rc.plugins[3][1].prepareCmd, "sync-theme-version.mjs", "prepareCmd");
  assertIncludes(rc.plugins[3][1].prepareCmd, "build-theme-package.mjs", "prepareCmd");
  assertIncludes(plugins, "dist/*.wbt.gz*", "release assets");
  assertIncludes(read(".github/workflows/release.yml"), "GPG_PRIVATE_KEY", "signing secret");
  assertNotIncludes(plugins, "conventionalcommits", "external preset (bundled angular is used)");
  assertIncludes(read(".github/workflows/release.yml"), "semantic-release", "release workflow");
  assertIncludes(read(".github/workflows/ci.yml"), "run-tests.mjs", "CI workflow");
  assertIncludes(read(".qlty/qlty.toml"), "exclude_patterns", "Qlty config");
  return "plugins + workflows";
});

function normalizeVersion(v) {
  const parts = String(v).split(".");
  while (parts.length < 3) parts.push("0");
  return parts.join(".");
}

check("version sync keeps theme.info and package.json aligned", () => {
  const pkg = JSON.parse(read("package.json"));
  const info = read("theme.info");
  const themeVersion = (info.match(/^version=(.+)$/m) || [])[1].trim();
  assert(
    normalizeVersion(themeVersion) === normalizeVersion(pkg.version),
    `theme.info ${themeVersion} does not match package.json ${pkg.version}`
  );
  return `theme ${themeVersion} / package ${pkg.version}`;
});

check("Webmin theme package builds with expected contents", () => {
  if (!TAR) return "SKIPPED: tar not found (package contents not verified)";
  const outDir = path.join(root, "dist");
  fs.rmSync(outDir, { recursive: true, force: true });
  const build = spawnSync(process.execPath, ["scripts/build-theme-package.mjs", "0.0.0-test"], {
    cwd: root,
    encoding: "utf8",
    env: SAFE_ENV
  });
  assert(build.status === 0, `${build.stdout || ""}\n${build.stderr || ""}`.trim());
  const archive = path.join(outDir, "one-theme-0.0.0-test.wbt.gz");
  assert(fs.existsSync(archive), "archive was not created");
  const list = spawnSync(TAR, ["tzf", archive], { encoding: "utf8", env: SAFE_ENV });
  assert(list.status === 0, (list.stderr || "").trim());
  assertIncludes(list.stdout, "one-theme/theme.info", "archive");
  assertIncludes(list.stdout, "one-theme/authentic-init.pl", "archive");
  assertIncludes(list.stdout, "one-theme/unauthenticated/css/1panel/1panel.css", "archive");
  assertNotIncludes(list.stdout, "one-theme/.git/", "archive");
  assertNotIncludes(list.stdout, "one-theme/tests/", "archive");
  assertNotIncludes(list.stdout, "one-theme/package.json", "archive");
  const verbose = spawnSync(TAR, ["tvzf", archive], { encoding: "utf8", env: SAFE_ENV });
  const worker = verbose.stdout.split("\n").find((l) => l.includes("one-theme/service-worker.js"));
  assert(worker && !worker.trim().startsWith("l"), "service-worker.js must be a regular file, not a symlink");
  for (const bad of ["..", ".", "-bad", ".hidden"]) {
    const r = spawnSync(process.execPath, ["scripts/build-theme-package.mjs", "0.0.0-test"], {
      cwd: root,
      encoding: "utf8",
      env: { ...SAFE_ENV, THEME_PACKAGE_DIR: bad }
    });
    assert(r.status !== 0, `invalid package directory ${bad} must fail`);
  }
  const badPackage = spawnSync(process.execPath, ["scripts/build-theme-package.mjs", "0.0.0-test"], {
    cwd: root,
    encoding: "utf8",
    env: { ...SAFE_ENV, THEME_PACKAGE_NAME: ".." }
  });
  assert(badPackage.status !== 0, "invalid package name must fail");
  const script = read("scripts/build-theme-package.mjs");
  assertIncludes(script, "realpathSync", "external symlink guard");
  assertIncludes(script, 'relReal === ".."', "symlink parent check");
  assertIncludes(script, 'startsWith(".." + path.sep)', "symlink separator check");
  assertIncludes(script, "excludeTopLevel.has(realTop)", "symlink target exclusion");
  assertIncludes(script, "realRoot", "canonical repo root");
  assertIncludes(script, "isDirectory()", "directory symlink support");
  assertIncludes(script, '"--", themeName', "tar operand guard");
  fs.rmSync(outDir, { recursive: true, force: true });
  return "theme.info + skin + Perl entrypoint";
});

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

for (const r of results) {
  const icon = r.ok ? "PASS" : "FAIL";
  console.log(`[${icon}] ${r.name}${r.detail ? ` — ${r.detail}` : ""}`);
}

console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (failed > 0) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
