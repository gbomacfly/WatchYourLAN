package macvendor

import (
	"maps"
	"testing"
)

func TestParse(t *testing.T) {
	cases := []struct {
		name string
		raw  string
		want Overrides
	}{
		{"empty", "", Overrides{}},
		{"line breaks", "BC:24:11=Proxmox VM\r\n02-42=Docker\n", Overrides{"bc2411": "Proxmox VM", "0242": "Docker"}},
		{"semicolons", "bc2411=Proxmox VM; 02:42 = Docker;", Overrides{"bc2411": "Proxmox VM", "0242": "Docker"}},
		{"full MAC and equals sign in name", "aa:bb:cc:dd:ee:ff=ESP32 = garage", Overrides{"aabbccddeeff": "ESP32 = garage"}},
		{"comments", "# lab; aa:bb:cc=No\n11:22:33=Yes", Overrides{"112233": "Yes"}},
		{"odd number of digits", "8c:a6:82:7=Anhui", Overrides{"8ca6827": "Anhui"}},
		{"invalid entries are skipped", "nope=X\n=Y\nbc:24:11\nbc:24:11=\na=Z\naabbccddeeff00=Long\n11:22:33=Ok", Overrides{"112233": "Ok"}},
	}

	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := Parse(c.raw); !maps.Equal(got, c.want) {
				t.Errorf("Parse(%q) = %v, want %v", c.raw, got, c.want)
			}
		})
	}
}

func TestLookup(t *testing.T) {
	overrides := Parse("bc:24:11=Proxmox VM\nbc:24:11:aa:bb:cc=Router VM")

	cases := []struct {
		mac    string
		want   string
		wantOk bool
	}{
		{"bc:24:11:01:02:03", "Proxmox VM", true},
		{"BC-24-11-01-02-03", "Proxmox VM", true},
		{"bc:24:11:aa:bb:cc", "Router VM", true}, // longest prefix wins
		{"00:11:22:33:44:55", "", false},
		{"", "", false},
	}

	for _, c := range cases {
		if got, ok := overrides.Lookup(c.mac); got != c.want || ok != c.wantOk {
			t.Errorf("Lookup(%q) = %q, %v, want %q, %v", c.mac, got, ok, c.want, c.wantOk)
		}
	}

	if _, ok := Parse("").Lookup("bc:24:11:01:02:03"); ok {
		t.Error("Lookup matched without any overrides")
	}
}
