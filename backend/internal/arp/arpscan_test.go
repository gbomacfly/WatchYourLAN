package arp

import (
	"slices"
	"testing"
)

func TestParseOutput(t *testing.T) {
	// With a header and footer, as printed without -x, a line without vendor and a cut off one
	text := "Interface: eth0, type: EN10MB, MAC: 02:42:00:00:00:01, IPv4: 192.168.1.2\n" +
		"Starting arp-scan 1.10.0 with 256 hosts\n" +
		"192.168.1.1\t3c:37:12:4a:10:01\tAVM GmbH\n" +
		"192.168.1.5\t02:42:ac:11:00:02\t(Unknown: locally administered)\r\n" +
		"192.168.1.6\t02:42:ac:11:00:03\n" +
		"192.168.1.7\n" +
		"192.168.1.8\t7a:42:7f:00:00:01\t(Unknown: locally administered)\n" +
		"\n" +
		"3 packets received by filter, 0 packets dropped by kernel\n"

	hosts := parseOutput(text, "eth0")
	if len(hosts) != 4 {
		t.Fatalf("got %d hosts, want 4: %v", len(hosts), hosts)
	}
	if h := hosts[0]; h.IP != "192.168.1.1" || h.Mac != "3c:37:12:4a:10:01" || h.Hw != "AVM GmbH" || h.Iface != "eth0" || h.Now != 1 {
		t.Errorf("unexpected host %+v", h)
	}
	if hw := hosts[1].Hw; hw != "(Unknown: locally administered)" {
		t.Errorf("unexpected vendor %q", hw)
	}
	if hw := hosts[2].Hw; hw != "" {
		t.Errorf("unexpected vendor %q", hw)
	}
	if hw := hosts[3].Hw; hw != "FRITZ! (probably)" {
		t.Errorf("unexpected vendor %q", hw)
	}
}

func TestIfaceArgs(t *testing.T) {
	tests := map[string][]string{
		"":                  {"-glNx", "-I", "eth0"},
		" -r 1  --retry=2 ": {"-glNx", "-r", "1", "--retry=2", "-I", "eth0"},
	}
	for args, want := range tests {
		if got := ifaceArgs("eth0", args); !slices.Equal(got, want) {
			t.Errorf("args %q: got %q, want %q", args, got, want)
		}
	}
}
