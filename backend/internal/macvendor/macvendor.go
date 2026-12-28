// Package macvendor lets users give MAC address prefixes their own vendor names, for
// hardware the OUI database can't identify (homemade devices, virtual machines, ...).
package macvendor

import (
	"log/slog"
	"strings"
)

const (
	minPrefixLen = 2  // hex digits, one byte
	maxPrefixLen = 12 // hex digits, a full MAC address
)

var separators = strings.NewReplacer(":", "", "-", "", ".", "")

// Overrides maps normalized MAC prefixes (lowercase hex digits only) to vendor names.
type Overrides map[string]string

// Parse reads "PREFIX=Name" entries, separated by line breaks or semicolons. Prefixes can
// be written with or without separators and in any case. Blank entries and lines starting
// with "#" are ignored, invalid entries are skipped with a warning.
func Parse(raw string) Overrides {
	overrides := Overrides{}

	for _, line := range strings.FieldsFunc(raw, func(r rune) bool { return r == '\n' || r == '\r' }) {
		if strings.HasPrefix(strings.TrimSpace(line), "#") {
			continue
		}

		for _, entry := range strings.Split(line, ";") {
			entry = strings.TrimSpace(entry)
			if entry == "" {
				continue
			}

			mac, name, found := strings.Cut(entry, "=")
			prefix := normalize(mac)
			name = strings.TrimSpace(name)

			if !found || name == "" || !validPrefix(prefix) {
				slog.Warn("Ignoring invalid MAC vendor override, expected PREFIX=Name", "entry", entry)
				continue
			}
			overrides[prefix] = name
		}
	}

	return overrides
}

// Lookup returns the name for the longest prefix matching mac.
func (o Overrides) Lookup(mac string) (string, bool) {
	if len(o) == 0 {
		return "", false
	}

	mac = normalize(mac)
	for n := min(len(mac), maxPrefixLen); n >= minPrefixLen; n-- {
		if name, ok := o[mac[:n]]; ok {
			return name, true
		}
	}

	return "", false
}

func normalize(mac string) string {
	return strings.ToLower(separators.Replace(strings.TrimSpace(mac)))
}

func validPrefix(prefix string) bool {
	if len(prefix) < minPrefixLen || len(prefix) > maxPrefixLen {
		return false
	}
	return strings.Trim(prefix, "0123456789abcdef") == ""
}
