package ifacecolor

import "testing"

func TestClean(t *testing.T) {
	for raw, want := range map[string]string{
		"":                              "",
		" ; \n":                         "",
		"eth0=#2563eb":                  "eth0=#2563eb",
		"eth0=#2563EB; wlan0 = 16a34a ": "eth0=#2563eb;wlan0=#16a34a",
		"br0=#111111\r\nbr1=#222222":    "br0=#111111;br1=#222222",
		"eth0.10=#111111":               "eth0.10=#111111",
		"br0=#111111;br0=#222222":       "br0=#222222",
		"eth0=red;br0=#111111":          "br0=#111111",
		"eth0=#fff":                     "",
		"eth0":                          "",
		"=#111111":                      "",
		"a b=#111111":                   "",
		`eth0=#111111"onload="x`:        "",
		"eth0=#111111}body{color:red":   "",
	} {
		if got := Clean(raw); got != want {
			t.Errorf("Clean(%q) = %q, want %q", raw, got, want)
		}
	}
}
