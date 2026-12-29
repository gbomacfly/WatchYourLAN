package netifaces

import (
	"reflect"
	"testing"
)

func TestDefaultRoutes(t *testing.T) {
	const routes = `Iface	Destination	Gateway 	Flags	RefCnt	Use	Metric	Mask		MTU	Window	IRTT
enp6s18	00000000	01B2A8C0	0003	0	0	100	00000000	0	0	0
tun0	00000000	00000000	0001	0	0	0	00000080	0	0	0
docker0	0000E8AC	00000000	0001	0	0	0	0000FEFF	0	0	0
`
	want := map[string]bool{"enp6s18": true}
	if got := defaultRoutes(routes); !reflect.DeepEqual(got, want) {
		t.Errorf("defaultRoutes() = %v, want %v", got, want)
	}
	if got := defaultRoutes(""); len(got) != 0 {
		t.Errorf("defaultRoutes(\"\") = %v, want none", got)
	}
}

func TestIsVirtual(t *testing.T) {
	for name, want := range map[string]bool{
		"docker0": true, "br-1a2b3c4d5e6f": true, "veth16a7482": true, "hassio": true,
		"br0": false, "vmbr0": false, "bond0": false, "eth0": false, "enp6s18": false, "wlan0": false,
	} {
		if got := isVirtual(name); got != want {
			t.Errorf("isVirtual(%q) = %v, want %v", name, got, want)
		}
	}
}

func TestMissing(t *testing.T) {
	want := []string{"does-not-exist"}
	if got := Missing("  does-not-exist "); !reflect.DeepEqual(got, want) {
		t.Errorf("Missing() = %v, want %v", got, want)
	}
	if got := Missing(""); len(got) != 0 {
		t.Errorf("Missing(\"\") = %v, want none", got)
	}
}
