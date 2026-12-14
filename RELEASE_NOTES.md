# Release notes

## [26.81.6](https://github.com/ashcoft/one-theme/compare/v26.81.5...v26.81.6) (2026-12-14)


### Bug Fixes

* **file-manager:** use rmtree for directories that cannot be renamed ([#8](https://github.com/ashcoft/one-theme/issues/8)) ([a84fb94](https://github.com/ashcoft/one-theme/commit/a84fb943515f2d16aaf4f231f17e94a319c60aad))

## [26.81.5](https://github.com/ashcoft/one-theme/compare/v26.81.4...v26.81.5) (2026-12-14)


### Bug Fixes

* **file-manager:** deleting directories fails with "is a directory" ([#7](https://github.com/ashcoft/one-theme/issues/7)) ([f55468e](https://github.com/ashcoft/one-theme/commit/f55468e01aa97b4d5d6235c67effaea19704ed42))

## [26.81.4](https://github.com/ashcoft/one-theme/compare/v26.81.3...v26.81.4) (2026-12-14)


### Bug Fixes

* **mobile:** let the sidebar drawer keep its own width ([#6](https://github.com/ashcoft/one-theme/issues/6)) ([1f146a4](https://github.com/ashcoft/one-theme/commit/1f146a493bd13d75a1f1c494ce23035206814f66))

## [26.81.3](https://github.com/ashcoft/one-theme/compare/v26.81.2...v26.81.3) (2026-12-14)


### Bug Fixes

* keep the bulk-confirm bar readable in dark themes ([#5](https://github.com/ashcoft/one-theme/issues/5)) ([6cc55b8](https://github.com/ashcoft/one-theme/commit/6cc55b8417af717242bd6ec496ce9b0f5264ad56))

## [26.81.2](https://github.com/ashcoft/one-theme/compare/v26.81.1...v26.81.2) (2026-12-14)

## [26.81.1](https://github.com/ashcoft/one-theme/compare/v26.81.0...v26.81.1) (2026-12-13)


### Bug Fixes

* keep bulk-action submit buttons working ([#3](https://github.com/ashcoft/one-theme/issues/3)) ([672f483](https://github.com/ashcoft/one-theme/commit/672f483e0324b407d48f81305223bcdb018bd28d))

# [26.81.0](https://github.com/ashcoft/one-theme/compare/v26.80.5...v26.81.0) (2026-12-12)


### Bug Fixes

* canonicalize repo root and allow directory symlinks ([4db615c](https://github.com/ashcoft/one-theme/commit/4db615c51ee7e663a73de8e0bdf5b1de78795624))
* **css:** only tint the active Webmin switch icon ([8004946](https://github.com/ashcoft/one-theme/commit/8004946edfeb3530ef5dbd0fa5c1589971a511bf))
* **css:** remove duplicate switch-mins rule ([07130eb](https://github.com/ashcoft/one-theme/commit/07130ebb41cb4eb95c5ad53903086bd0a3c7f5a4))
* exclude symlink targets in excluded dirs; portable perl probe ([521f9b7](https://github.com/ashcoft/one-theme/commit/521f9b7aef5a9ab7bf1c92b51c06c98a07a6d02c))
* harden package build against review findings ([3776064](https://github.com/ashcoft/one-theme/commit/3776064ccbcb1a7adbcd53352ac17dbcb422cb19))
* issues found during live Webmin install ([6dce99e](https://github.com/ashcoft/one-theme/commit/6dce99ef496221aa01b239865858e65b03f06c68))
* keep in-repo dot-dot symlink targets ([649876b](https://github.com/ashcoft/one-theme/commit/649876b6e3df97b02a868a6971fc667403758a0c))
* re-apply One Theme metadata rename ([90d6c2c](https://github.com/ashcoft/one-theme/commit/90d6c2c32023c70b8675c95f1f2a10e9d37861d4))
* resolve S4036 and dark switch contrast review findings ([80f80b4](https://github.com/ashcoft/one-theme/commit/80f80b48e0f4a9f835a8ec0fc7001b28fafa72a6))
* use absolute tar with fixed PATH ([0057542](https://github.com/ashcoft/one-theme/commit/0057542f6d4b3b000a96c61ab0691ace5cc8a9c8))


### Features

* rename theme to One Theme / one-theme ([56551b0](https://github.com/ashcoft/one-theme/commit/56551b0ad2c46b08ec4b0c3034130d963d068e28))

## [26.80.5](https://github.com/ashcoft/one-theme/compare/v26.80.4...v26.80.5) (2026-12-11)

## [26.80.4](https://github.com/ashcoft/one-theme/compare/v26.80.3...v26.80.4) (2026-12-11)

## [26.80.3](https://github.com/ashcoft/one-theme/compare/v26.80.2...v26.80.3) (2026-12-11)

## [26.80.2](https://github.com/ashcoft/one-theme/compare/v26.80.1...v26.80.2) (2026-12-11)

## [26.80.1](https://github.com/ashcoft/one-theme/compare/v26.80.0...v26.80.1) (2026-12-11)


### Bug Fixes

* address review findings across a11y, focus, release and CI ([fe8cad3](https://github.com/ashcoft/one-theme/commit/fe8cad38ae2a93d54d5e012ae994976a29f86f2f))
* **ci:** address accessibility findings and CodeFactor scope ([2242e90](https://github.com/ashcoft/one-theme/commit/2242e901e984e67ef0720abe93b18eea6dd894ce))
* **ci:** reduce module collector complexity and deduplicate CSS ([3dd960d](https://github.com/ashcoft/one-theme/commit/3dd960df9e2c80e895f29e3adc77a854017659ec))
* **menu:** keep submenu toggling, align chevrons and test menus ([d3f8106](https://github.com/ashcoft/one-theme/commit/d3f8106063fe0af1a5ad25f33167d96c478e517b))
* **preview:** remove inline scripts and handlers ([6c317d2](https://github.com/ashcoft/one-theme/commit/6c317d2ee8a02dde3538f5614913ccf73de2f87f))
* **release:** run semantic-release on Node 22 ([ca6bec5](https://github.com/ashcoft/one-theme/commit/ca6bec59360888fc0363923deba128d5b143b70e))
* **release:** use Node 26 for semantic-release 26 ([614bb11](https://github.com/ashcoft/one-theme/commit/614bb11dde6b8703a8832772fbcaa1fc738d76f6))
* **release:** use semantic-release bundled angular preset ([7431dba](https://github.com/ashcoft/one-theme/commit/7431dba5785b53931d3f6b35f2f471f746b676ff))

This file is generated by [semantic-release](https://github.com/semantic-release/semantic-release)
from [Conventional Commits](https://www.conventionalcommits.org/) on every push to `master`.

Commit types map to releases as follows:

| Commit type | Release |
| --- | --- |
| `feat` | minor |
| `fix`, `perf`, `revert`, `docs`, `chore`, `refactor`, `test`, `build`, `ci` | patch |
| any commit with `BREAKING CHANGE:` / `!` | major |

The release workflow also keeps `theme.info` and `package.json` in sync via
`scripts/sync-theme-version.mjs`.
