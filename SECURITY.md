# Security Policy

**English** · [Deutsch](SECURITY.de.md)

## Supported Versions

This is a fork of [aceberg/WatchYourLAN](https://github.com/aceberg/WatchYourLAN)
that tracks `main` directly - there is no separate long-term-support branch.
Only the latest release (the most recent `ghcr.io/gbomacfly/watchyourlan`
image / version tag, see [CHANGELOG.md](CHANGELOG.md)) is supported with
security fixes. Please update to the latest version before reporting an
issue, if possible.

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, use GitHub's private vulnerability reporting for this repository:
open the **Security** tab on
[github.com/gbomacfly/WatchYourLAN](https://github.com/gbomacfly/WatchYourLAN/security)
and click **"Report a vulnerability"**. This opens a private advisory that
only the maintainers can see until it's resolved.

Please include, where applicable:
- The version/commit affected
- Steps to reproduce, or a minimal example
- The potential impact (what an attacker could do with it)

You should expect an initial response within a few days. If the issue is
confirmed, we'll work with you on a fix and a coordinated disclosure
timeline before any public advisory is published.

## Scope Notes

WatchYourLAN is designed to be run on a trusted local network and does not
currently implement its own authentication (see the "Auth" section of the
[README](README.md) for recommended reverse-proxy-based setups like Authelia
or [ForAuth](https://github.com/aceberg/ForAuth)). Reports that boil down to
"the API has no built-in login" are a known, by-design limitation rather
than a vulnerability - but reports about anything the API lets an
unauthenticated LAN caller do *beyond* what the UI itself needs (e.g.
reaching hosts/services outside the LAN it scans, denial-of-service via a
single request, SQL/command injection, path traversal, or any way to corrupt
the database) are very much in scope and appreciated.
