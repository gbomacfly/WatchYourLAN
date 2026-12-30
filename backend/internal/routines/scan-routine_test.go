package routines

import (
	"slices"
	"sync/atomic"
	"testing"
	"testing/synctest"
	"time"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// However often a scan is requested while one is running: they never overlap, and there is
// exactly one more afterwards.
func TestScanLoop(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		conf.AppConfig.Timeout = 120
		requests := make(chan struct{}, 1)
		stop := make(chan struct{})
		var scans, running atomic.Int32

		request := func() {
			select {
			case requests <- struct{}{}:
			default:
			}
		}

		request()
		go func() {
			defer func() { _ = recover() }()
			scanLoop(requests, func() {
				select {
				case <-stop:
					panic("end of the test")
				default:
				}
				if running.Add(1) > 1 {
					t.Error("two scans at the same time")
				}
				time.Sleep(10 * time.Second)
				running.Add(-1)
				scans.Add(1)
			})
		}()

		time.Sleep(time.Second)
		for range 5 {
			request()
		}
		time.Sleep(30 * time.Second)
		if n := scans.Load(); n != 2 {
			t.Errorf("%d scans after the requests, want 2", n)
		}

		time.Sleep(125 * time.Second)
		if n := scans.Load(); n != 3 {
			t.Errorf("%d scans after the pause, want 3", n)
		}

		close(stop)
		time.Sleep(200 * time.Second)
	})
}

func TestMerge(t *testing.T) {
	found := byMAC([]models.Host{
		{Mac: "aa:bb:cc:dd:ee:03", IP: "192.168.0.3", Iface: "br0", Hw: "Router"},
		{Mac: "aa:bb:cc:dd:ee:06", IP: "192.168.0.6", Iface: "br0"},
		{Mac: "AA:BB:CC:DD:EE:03", IP: "192.168.128.3", Iface: "br1", Hw: "Router"},
		{Mac: "aa:bb:cc:dd:ee:03", IP: "192.168.0.3", Iface: "br0", Hw: "Router"},
	})
	if len(found) != 2 {
		t.Fatalf("got %d devices, want 2", len(found))
	}

	router := found["aa:bb:cc:dd:ee:03"]
	all := models.TagList{"192.168.0.3", "192.168.128.3"}

	for current, want := range map[string][2]string{
		"":              {"192.168.0.3", "br0"},
		"192.168.0.3":   {"192.168.0.3", "br0"},
		"192.168.128.3": {"192.168.128.3", "br1"},
		"192.168.0.99":  {"192.168.0.3", "br0"}, // got a new address
	} {
		host := merge(router, current)
		if host.IP != want[0] || host.Iface != want[1] || !slices.Equal(host.Addresses, all) {
			t.Errorf("current %q: got %s on %s with %v, want %v with %v", current, host.IP, host.Iface, host.Addresses, want, all)
		}
	}
}
