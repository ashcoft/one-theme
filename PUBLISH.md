# Publishing this fork

This repository is a fork of `webmin/authentic-theme`. The 1Panel theme lives on
the `1panel-theme` branch; `master` mirrors upstream.

```
origin   https://github.com/ashcoft/one-theme.git
upstream https://github.com/webmin/authentic-theme.git
```

## Push the theme branch

Set the destination remote explicitly before pushing:

```sh
git remote set-url origin https://github.com/ashcoft/one-theme.git
git push origin 1panel-theme
git push origin v26.80.0
```

Do **not** push `master`: it is the upstream baseline. Push the branch that
contains the theme commits (`1panel-theme`).

## Open the pull request

**https://github.com/ashcoft/one-theme/compare/master...1panel-theme?expand=1**

## First release baseline

The semantic-release workflow expects a `v26.80.0` baseline tag. It is created in
this checkout and must be pushed with the branch:

```sh
git push origin v26.80.0
```

Without the tag, the first release would start at `1.0.0` instead of the theme's
current version.

## Upstream

The changes are additive and could be proposed to `webmin/authentic-theme`, but
the 1Panel look is opinionated and may not be accepted upstream.
