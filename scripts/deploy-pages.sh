#!/usr/bin/env bash
# Publish the built site to GitHub Pages.
#
# The site lives at https://<owner>.github.io/<repo>/, so the build needs the
# matching base path or every asset 404s. The output is pushed to the gh-pages
# branch; GitHub serves it directly, with 404.html acting as the SPA fallback so
# deep links like /tutor keep working.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SLUG="${REPO_SLUG:-ambikamlbscek/sonuslab}"
OWNER="${SLUG%%/*}"
NAME="${SLUG##*/}"
BASE="${VITE_BASE:-/$NAME/}"

cd "$ROOT"

echo "Building with base $BASE"
VITE_BASE="$BASE" pnpm run build:static

OUT="$ROOT/dist/public"
if [[ ! -f "$OUT/index.html" ]]; then
  echo "Build produced no index.html at $OUT" >&2
  exit 1
fi

TMP="$(mktemp -d)"
cleanup() {
  git -C "$ROOT" worktree remove --force "$TMP" >/dev/null 2>&1 || rm -rf "$TMP"
}
trap cleanup EXIT

git -C "$ROOT" worktree add --detach "$TMP" >/dev/null
cd "$TMP"
git checkout -q --orphan "pages-$(date +%s)"
git rm -rf . >/dev/null 2>&1 || true
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +

cp -R "$OUT"/. .
touch .nojekyll
cp index.html 404.html

# index.html loads the Manus platform config script. There is no server on
# Pages, so ship a tiny stub instead of a 404.
mkdir -p api/platform
echo 'window.__MANUS_CONFIG__ = window.__MANUS_CONFIG__ || {};' > api/platform/config.js

git add -A
git commit -q -m "Deploy SonusLab to GitHub Pages"
git push -f origin HEAD:refs/heads/gh-pages

echo "Deployed: https://$OWNER.github.io/$NAME/"
