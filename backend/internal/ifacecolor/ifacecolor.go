// Package ifacecolor checks the colors that users give their network interfaces.
package ifacecolor

import (
	"log/slog"
	"regexp"
	"strings"
)

var color = regexp.MustCompile(`^#[0-9a-f]{6}$`)

// Clean reads "INTERFACE=#RRGGBB" entries, separated by semicolons or line breaks, and
// returns the valid ones in the form "eth0=#2563eb;wlan0=#16a34a". The # is optional.
// If an interface is listed twice, the last color counts.
func Clean(raw string) string {
	names := []string{}
	colors := map[string]string{}

	for _, entry := range strings.FieldsFunc(raw, func(r rune) bool { return r == ';' || r == '\n' || r == '\r' }) {
		entry = strings.TrimSpace(entry)
		if entry == "" {
			continue
		}

		name, value, _ := strings.Cut(entry, "=")
		name = strings.TrimSpace(name)
		value = "#" + strings.TrimPrefix(strings.ToLower(strings.TrimSpace(value)), "#")

		if name == "" || strings.ContainsAny(name, " \t") || !color.MatchString(value) {
			slog.Warn("Ignoring invalid interface color, expected INTERFACE=#RRGGBB", "entry", entry)
			continue
		}
		if _, ok := colors[name]; !ok {
			names = append(names, name)
		}
		colors[name] = value
	}

	for i, name := range names {
		names[i] = name + "=" + colors[name]
	}

	return strings.Join(names, ";")
}
