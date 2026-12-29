#!/bin/sh
# Started by the menu entry: opens the web GUI and starts the service if needed.

port=$(sed -n "s/^port: *[\"']\{0,1\}\([0-9][0-9]*\).*/\1/p" /etc/watchyourlan/config_v2.yaml 2>/dev/null)
url="http://localhost:${port:-8840}/"

if ! systemctl is-active --quiet watchyourlan.service; then
  # Not started automatically on installation, because the web GUI has no login
  if command -v pkexec >/dev/null 2>&1; then
    pkexec systemctl enable --now watchyourlan.service || exit 1
  else
    systemctl enable --now watchyourlan.service || exit 1
  fi
  sleep 2
  # Without any data yet, the interface has to be set first
  [ -n "$port" ] || url="${url}config"
fi

exec xdg-open "$url"
