package macvendor

import "testing"

func TestDetect(t *testing.T) {
	tests := []struct{ mac, vendor, want string }{
		{"7a:42:7f:00:00:01", LocallyAdministered, Fritz},               // from 74:42:7f
		{"62:FF:4D:00:00:01", LocallyAdministered, Fritz},               // from 7c:ff:4d
		{"02:42:7f:00:00:01", LocallyAdministered, LocallyAdministered}, // Docker
		{"a6:dd:34:00:00:01", LocallyAdministered, LocallyAdministered}, // random
		{"74:42:7f:00:00:01", "AVM GmbH", "AVM GmbH"},
		{"7a:42:7f:00:00:01", "Someone else", "Someone else"},
		{"7a:42:7f:00:00:01", "", ""},
		{"7a:42", LocallyAdministered, LocallyAdministered},
	}
	for _, test := range tests {
		if got := Detect(test.mac, test.vendor); got != test.want {
			t.Errorf("Detect(%q, %q) = %q, want %q", test.mac, test.vendor, got, test.want)
		}
	}
}
