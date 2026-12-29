#!/bin/sh
# Runs after installing or upgrading the deb and rpm packages.
# Arguments: deb "configure [old version]", rpm "1" (install) or "2" (upgrade).

command -v systemctl >/dev/null 2>&1 || exit 0

systemctl daemon-reload >/dev/null 2>&1 || true

if [ "$1" = "2" ] || { [ "$1" = "configure" ] && [ -n "$2" ]; }; then
  # Use the new version if the service is running, but never turn it on
  systemctl try-restart watchyourlan.service >/dev/null 2>&1 || true
else
  echo "Start WatchYourLAN with: sudo systemctl enable --now watchyourlan"
  echo "Then open http://localhost:8840 and follow the instructions to set the network interface."
  echo "The web GUI has no login, so do not make port 8840 reachable from the internet."
fi

exit 0
