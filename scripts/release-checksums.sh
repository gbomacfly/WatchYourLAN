#!/bin/sh
# Adds a file with the SHA-256 checksum next to every file of a release on GitHub, for
# example watchyourlan_2.23.0_linux_amd64.deb.sha256. They are made from
# checksums.txt, the list GoReleaser adds, which is then removed from the release.
# Usage: release-checksums.sh <tag>, for example v2.23.0

set -eu

tag=$1
repo=gbomacfly/WatchYourLAN

dir=$(mktemp -d)
trap 'rm -r "$dir"' EXIT
cd "$dir"

gh release download "$tag" --repo "$repo" --pattern checksums.txt

while read -r sum file; do
  printf '%s  %s\n' "$sum" "$file" > "$file.sha256"
done < checksums.txt

gh release upload "$tag" --repo "$repo" --clobber ./*.sha256
gh release delete-asset "$tag" checksums.txt --repo "$repo" --yes
