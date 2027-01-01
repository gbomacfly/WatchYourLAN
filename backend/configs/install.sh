#!/bin/sh

cp watchyourlan /usr/bin/
cp watchyourlan.service /lib/systemd/system/
mkdir -p /usr/share/man/man1 /usr/share/man/de/man1
cp man/man1/watchyourlan.1 /usr/share/man/man1/
cp man/de/man1/watchyourlan.1 /usr/share/man/de/man1/
