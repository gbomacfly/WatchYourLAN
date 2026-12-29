#!/bin/sh
# Runs before removing the deb and rpm packages.
# Arguments: deb "remove" or "upgrade", rpm "0" (remove) or "1" (upgrade).

command -v systemctl >/dev/null 2>&1 || exit 0

if [ "$1" = "remove" ] || [ "$1" = "0" ]; then
  systemctl stop watchyourlan.service >/dev/null 2>&1 || true
  systemctl disable watchyourlan.service >/dev/null 2>&1 || true
fi

exit 0
