package conf

import "testing"

func TestValidLanguage(t *testing.T) {
	cases := map[string]string{
		"en":    "en",
		"de":    "de",
		" DE ":  "de",
		"auto":  "auto",
		"":      "auto",
		"fr":    "auto",
		"de_DE": "auto",
	}

	for value, want := range cases {
		if got := ValidLanguage(value); got != want {
			t.Errorf("ValidLanguage(%q) = %q, want %q", value, got, want)
		}
	}
}
