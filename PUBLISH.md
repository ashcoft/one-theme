# Publishing this fork

The working tree is committed and the remotes are already prepared:

```
origin   https://github.com/ashcoft/authentic-theme.git   (your fork — not created yet)
upstream https://github.com/webmin/authentic-theme.git    (original)
```

The automation that produced this branch uses a GitHub App token with
`contents: write` but **without** the `administration: write` permission, so it
cannot create a repository or a fork. Create the destination once, then push:

## Option A — fork in the browser / CLI

```sh
# with the GitHub CLI, authenticated as ashcoft
gh repo fork webmin/authentic-theme --clone=false

# from this checkout
git push -u origin master
```

## Option B — empty repository

1. Create an empty repository named `authentic-theme` (or any name you like)
   under `https://github.com/ashcoft/`.
2. Point `origin` at it if you chose a different name:
   ```sh
   git remote set-url origin https://github.com/ashcoft/<name>.git
   ```
3. Push:
   ```sh
   git push -u origin master
   ```

## After pushing

* Set the repository description to something like
  “1Panel-inspired theme for Webmin, forked from Authentic Theme”.
* Optionally open a pull request against `webmin/authentic-theme` only if you
  want to upstream the skin. The changes are additive, so a PR is possible,
  but the 1Panel look is opinionated and may not be accepted upstream.
