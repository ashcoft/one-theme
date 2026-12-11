#!/usr/bin/env node
/*
 * Keep the Webmin theme version and package.json version in sync.
 *
 * Semantic-release calls this with the next version, e.g.
 *   node scripts/sync-theme-version.mjs 26.81.0
 *
 * Webmin's theme_version() understands major.minor and major.minor.patch,
 * so the full semver is safe to store in theme.info.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`usage: node scripts/sync-theme-version.mjs <semver>\nreceived: ${version || "(none)"}`);
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const pkgPath = path.join(root, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
pkg.version = version;
fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

const infoPath = path.join(root, "theme.info");
const info = fs.readFileSync(infoPath, "utf8");
if (!/^version=/m.test(info)) {
  console.error("theme.info has no version= line");
  process.exit(1);
}
const nextInfo = info.replace(/^version=.*$/m, `version=${version}`);
fs.writeFileSync(infoPath, nextInfo);

console.log(`synced theme.info and package.json to ${version}`);
