#!/bin/sh
# Brings the formula in the Homebrew tap gbomacfly/homebrew-tap up to date.
# GoReleaser writes the formula, this pushes it.
# Needs TAP_KEY, the private half of a deploy key of the tap with write access; skipped without it.
# Usage: push-tap.sh <tag>, for example v2.23.0

set -eu

version=${1#v}
formula=$PWD/backend/dist/homebrew/Formula/watchyourlan.rb

# before the key, so a changed path is noticed in any case
grep -qxF "  version \"$version\"" "$formula" || {
  echo "::error::No formula for $version in $formula"
  exit 1
}

if [ -z "${TAP_KEY:-}" ]; then
  echo "::warning::TAP_KEY not set, the Homebrew tap stays as it is"
  exit 0
fi

dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
(umask 077 && printf '%s\n' "$TAP_KEY" > "$dir/key")
# the keys of GitHub, as it publishes them, instead of trusting whoever answers
gh api meta --jq '.ssh_keys[] | "github.com " + .' > "$dir/hosts"
export GIT_SSH_COMMAND="ssh -i $dir/key -o IdentitiesOnly=yes -o UserKnownHostsFile=$dir/hosts"

git clone -q git@github.com:gbomacfly/homebrew-tap.git "$dir/tap"
cd "$dir/tap"
mkdir -p Formula
cp "$formula" Formula/watchyourlan.rb
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add Formula/watchyourlan.rb
if git diff --cached --quiet; then
  echo "formula unchanged"
  exit 0
fi
git commit -q -m "watchyourlan $version"
# another project can write its formula at the same time
for _ in 1 2 3 4 5; do
  if git push -q; then exit 0; fi
  git pull -q --rebase
done
exit 1
