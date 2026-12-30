package routines

import (
	"sync/atomic"
	"testing"
	"testing/synctest"
	"time"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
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
