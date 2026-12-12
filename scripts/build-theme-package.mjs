#!/usr/bin/env node
/*
 * Build the Webmin theme package used by the GitHub release.
 *
 * Produces dist/authentic-theme-<version>.wbt.gz with a top-level
 * authentic-theme/ directory, matching the upstream Webmin theme package.
 * If GPG_PRIVATE_KEY is set, also writes
 * dist/authentic-theme-<version>.wbt.gz-sig.asc.
 *
 * Usage: node scripts/build-theme-package.mjs [version]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const realRoot = fs.realpathSync(root);

function findBinary(candidates) {
  for (const candidate of candidates) if (fs.existsSync(candidate)) return candidate;
  return null;
}

const TAR = findBinary(["/usr/bin/tar", "/bin/tar", "/usr/local/bin/tar", "/opt/homebrew/bin/tar", "/opt/homebrew/bin/gtar", "/usr/local/bin/gtar", "/opt/local/bin/tar"]);
const GPG = findBinary(["/usr/bin/gpg", "/usr/local/bin/gpg", "/bin/gpg", "/opt/homebrew/bin/gpg", "/opt/local/bin/gpg"]);
const SAFE_ENV = {
  ...process.env,
  PATH: "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
};

function readVersion() {
  if (process.argv[2]) return process.argv[2];
  const info = fs.readFileSync(path.join(root, "theme.info"), "utf8");
  const match = info.match(/^version=(.+)$/m);
  return match ? match[1].trim() : null;
}

const version = readVersion();
if (!version || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`invalid theme version: ${version || "(none)"}`);
  process.exit(1);
}
if (!TAR) {
  console.error("tar executable not found");
  process.exit(1);
}

const distDir = path.join(root, "dist");
const themeName = process.env.THEME_PACKAGE_DIR || "one-theme";
const packageName = process.env.THEME_PACKAGE_NAME || "one-theme";
function isSafePackageName(name) {
  return /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name) && name !== "." && name !== "..";
}
if (!isSafePackageName(themeName) || !isSafePackageName(packageName)) {
  console.error("invalid theme package directory name");
  process.exit(1);
}
const stageRoot = fs.mkdtempSync(path.join(os.tmpdir(), `${packageName}-`));
const themeDir = path.join(stageRoot, themeName);
fs.mkdirSync(distDir, { recursive: true });
const archive = path.join(distDir, `${packageName}-${version}.wbt.gz`);
const signature = `${archive}-sig.asc`;

// Development-only files that must not ship in the Webmin theme package.
const excludeTopLevel = new Set([
  ".git",
  ".github",
  ".qlty",
  ".crossnote",
  ".scripts-project",
  "node_modules",
  "dist",
  "tests",
  "preview",
  "docs",
  "scripts",
  "package.json",
  "package-lock.json",
  ".releaserc.json",
  ".codefactor.yml",
  "AGENTS.md",
  "PUBLISH.md",
  "RELEASE_NOTES.md",
  "README.md",
  "FUNDING.yml"
]);

fs.mkdirSync(themeDir, { recursive: true });

try {
  fs.cpSync(root, themeDir, {
    recursive: true,
    dereference: true,
    filter: (src) => {
      const rel = path.relative(root, src);
      if (!rel) return true;
      const top = rel.split(path.sep)[0];
      if (excludeTopLevel.has(top)) return false;
      let lstat;
      try {
        lstat = fs.lstatSync(src);
      } catch (e) {
        return false;
      }
      if (!lstat.isSymbolicLink()) return true;
      // Never dereference a symlink whose target escapes the repository.
      try {
        const real = fs.realpathSync(src);
        const relReal = path.relative(realRoot, real);
        if (!relReal || relReal === ".." || relReal.startsWith(".." + path.sep) || path.isAbsolute(relReal)) return false;
        const realTop = relReal.split(path.sep)[0];
        if (excludeTopLevel.has(realTop)) return false;
        const realStat = fs.statSync(real);
        return realStat.isFile() || realStat.isDirectory();
      } catch (e) {
        return false;
      }
    }
  });

  execFileSync(TAR, ["-czf", archive, "-C", stageRoot, "--", themeName], {
    stdio: "inherit",
    env: SAFE_ENV
  });
} finally {
  fs.rmSync(stageRoot, { recursive: true, force: true });
}

const digest = crypto.createHash("sha256").update(fs.readFileSync(archive)).digest("hex");
console.log(`built ${path.relative(root, archive)} (${fs.statSync(archive).size} bytes)`);
console.log(`sha256:${digest}`);

const privateKey = process.env.GPG_PRIVATE_KEY;
if (!privateKey) {
  console.log("GPG_PRIVATE_KEY not set; skipping signature");
  process.exit(0);
}
if (!GPG) {
  console.error("gpg executable not found");
  process.exit(1);
}

const keyFile = path.join(distDir, ".gpg-private-key");
fs.writeFileSync(keyFile, privateKey, { mode: 0o600 });
try {
  execFileSync(GPG, ["--batch", "--yes", "--import", keyFile], { stdio: "inherit", env: SAFE_ENV });
  const args = ["--batch", "--yes", "--armor", "--detach-sign", "--output", signature];
  if (process.env.GPG_PASSPHRASE) {
    args.push("--pinentry-mode", "loopback", "--passphrase", process.env.GPG_PASSPHRASE);
  }
  args.push(archive);
  execFileSync(GPG, args, { stdio: "inherit", env: SAFE_ENV });
  console.log(`signed ${path.relative(root, signature)}`);
} finally {
  fs.rmSync(keyFile, { force: true });
}
