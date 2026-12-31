#!/bin/sh
# Prints the section of a version from CHANGELOG.md, for the release page on GitHub.
# Usage: release-notes.sh <version>, for example 2.21.0 or v2.21.0

set -eu

version=${1#v}
root=$(cd "$(dirname "$0")/.." && pwd)

notes=$(awk -v start="## [Fork $version]" '
  index($0, "## ") == 1 { found = index($0, start) == 1; next }
  found
' "$root/CHANGELOG.md")

if [ -z "$notes" ]; then
  echo "CHANGELOG.md has no entry for $version" >&2
  exit 1
fi

cat <<END
$notes

---

[Installation](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html) · [Verify a download](https://gbomacfly.github.io/WatchYourLAN/INSTALLATION.html#verify-a-download) · [All changes](https://github.com/gbomacfly/WatchYourLAN/blob/main/CHANGELOG.md)
END
