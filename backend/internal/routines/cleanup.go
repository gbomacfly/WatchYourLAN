package routines

import (
	"log/slog"
	"time"

	"github.com/gbomacfly/WatchYourLAN/internal/cleanup"
	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/gdb"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

// removeExpired - remove devices that have been offline for too long. Runs right after a
// scan, so devices that just came back are not removed.
func removeExpired() {

	if conf.AppConfig.TrimOffline <= 0 {
		return
	}
	if hosts, ok := gdb.Select("now"); ok {
		removeHosts(cleanup.Expired(hosts, conf.AppConfig.TrimOffline, time.Now()))
	}
}

// RemoveOffline - remove all devices that are offline now, returns their number
func RemoveOffline() int {

	hosts, ok := gdb.Select("now")
	if !ok {
		return 0
	}

	return removeHosts(cleanup.Offline(hosts, time.Now()))
}

func removeHosts(hosts []models.Host) int {

	for _, host := range hosts {
		slog.Info("Removing offline host", "name", host.Name, "ip", host.IP, "mac", host.Mac, "last seen", host.Date)
		gdb.Delete("now", host.ID)
	}

	return len(hosts)
}
