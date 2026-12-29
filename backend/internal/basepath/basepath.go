// Package basepath finds out under which path a reverse proxy serves the web GUI.
package basepath

import (
	"net/http"
	"regexp"
	"strings"
)

// One or more path segments. The strict check matters because the value ends up in the
// page and in redirects: "//example.com" would lead to another server.
var valid = regexp.MustCompile(`^(/[A-Za-z0-9_~-][A-Za-z0-9._~-]*)+$`)

// Of returns the path without a slash at the end, for example "/api/hassio_ingress/abc"
// for the ingress of Home Assistant, or "" when the web GUI is served at "/".
func Of(r *http.Request) string {

	// Home Assistant before 2026.12 only sends X-Ingress-Path. Newer versions send both,
	// with the same value.
	for _, header := range []string{"X-Forwarded-Prefix", "X-Ingress-Path"} {
		path := strings.TrimRight(r.Header.Get(header), "/")
		if valid.MatchString(path) {
			return path
		}
	}

	return ""
}
