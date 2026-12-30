// Package cleanup finds devices that can be removed from the list.
package cleanup

import (
	"time"

	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

const dateFormat = "2006-01-02 15:04:05"

// Offline returns the devices that are offline and were last seen before the given time.
// Known devices, devices with tags and devices that were added by hand and never seen are
// always kept.
func Offline(hosts []models.Host, before time.Time) []models.Host {
	old := []models.Host{}

	for _, host := range hosts {
		if host.Now != 0 || host.Known != 0 || len(host.Tags) > 0 {
			continue
		}
		// For devices that are offline, this is the time they were last seen
		seen, err := time.ParseInLocation(dateFormat, host.Date, time.Local)
		if err == nil && seen.Before(before) {
			old = append(old, host)
		}
	}

	return old
}

// Expired is for the automatic cleanup: devices that have been offline for the given
// number of days. 0 turns it off.
func Expired(hosts []models.Host, days int, now time.Time) []models.Host {
	if days <= 0 {
		return []models.Host{}
	}

	// If nothing is online, the scan itself probably doesn't work, for example because a
	// cable is unplugged. That must not empty the list.
	online := false
	for _, host := range hosts {
		online = online || host.Now != 0
	}
	if !online {
		return []models.Host{}
	}

	return Offline(hosts, now.AddDate(0, 0, -days))
}
