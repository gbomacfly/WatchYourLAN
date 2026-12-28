package conf

import "strings"

// ValidLanguage returns the web GUI language to use for a configured value: "en", "de",
// or "auto" (follow the browser) for everything else.
func ValidLanguage(value string) string {
	switch value = strings.ToLower(strings.TrimSpace(value)); value {
	case "en", "de":
		return value
	default:
		return "auto"
	}
}
