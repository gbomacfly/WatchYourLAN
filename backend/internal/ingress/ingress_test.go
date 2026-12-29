package ingress

import (
	"os"
	"path/filepath"
	"testing"
)

func TestOnly(t *testing.T) {
	tests := map[string]struct {
		options string
		want    bool
	}{
		"off":           {`{"direct_access": false}`, true},
		"on":            {`{"direct_access": true}`, false},
		"no option":     {`{}`, false},
		"broken file":   {`{"direct_access": fal`, true},
		"empty file":    {``, true},
		"wrong type":    {`{"direct_access": "yes"}`, true},
		"other options": {`{"direct_access": false, "other": [1]}`, true},
	}
	for name, tt := range tests {
		t.Run(name, func(t *testing.T) {
			file := filepath.Join(t.TempDir(), "options.json")
			if err := os.WriteFile(file, []byte(tt.options), 0o600); err != nil {
				t.Fatal(err)
			}
			if got := Only(file); got != tt.want {
				t.Errorf("Only() = %v, want %v", got, tt.want)
			}
		})
	}

	t.Run("not Home Assistant", func(t *testing.T) {
		if Only(filepath.Join(t.TempDir(), "options.json")) {
			t.Error("Only() = true without an options file")
		}
	})
}

func TestFromHomeAssistant(t *testing.T) {
	for address, want := range map[string]bool{
		"172.30.32.2:51234":          true,
		"[::ffff:172.30.32.2]:51234": true,
		"192.168.178.20:51234":       false,
		"172.30.32.1:51234":          false,
		"172.30.32.20:51234":         false,
		"127.0.0.1:51234":            false,
		"[::1]:51234":                false,
		"172.30.32.2":                false,
		"":                           false,
	} {
		if got := FromHomeAssistant(address); got != want {
			t.Errorf("FromHomeAssistant(%q) = %v, want %v", address, got, want)
		}
	}
}
