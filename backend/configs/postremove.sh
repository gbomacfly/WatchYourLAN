#!/bin/sh
# Runs after removing the deb and rpm packages. Settings and database in
# /etc/watchyourlan are kept.

command -v systemctl >/dev/null 2>&1 || exit 0

systemctl daemon-reload >/dev/null 2>&1 || true

exit 0
