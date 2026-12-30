package routines

import (
	"slices"
	"strings"
	"time"

	"github.com/gbomacfly/WatchYourLAN/internal/arp"
	"github.com/gbomacfly/WatchYourLAN/internal/check"
	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/gdb"
	"github.com/gbomacfly/WatchYourLAN/internal/influx"
	"github.com/gbomacfly/WatchYourLAN/internal/macvendor"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
	"github.com/gbomacfly/WatchYourLAN/internal/notify"
	"github.com/gbomacfly/WatchYourLAN/internal/prometheus"
)

const minPause = time.Minute

// scanLoop runs one scan after the other, never two at the same time. The first one, and
// those that were requested, start right away, all others after the configured time.
func scanLoop(requests <-chan struct{}, scan func()) {
	for {
		select {
		case <-requests:
		case <-time.After(max(time.Duration(conf.AppConfig.Timeout)*time.Second, minPause)):
		}
		scan()
	}
}

func scan() {
	foundHosts := arp.Scan(conf.AppConfig.Ifaces, conf.AppConfig.ArpArgs, conf.AppConfig.ArpStrs)

	compareHosts(byMAC(foundHosts))
	removeExpired() // cleanup.go
}

// byMAC groups the results of a scan by device. A device is found several times if it has
// several addresses, in the same network or in others.
func byMAC(foundHosts []models.Host) map[string][]models.Host {
	found := make(map[string][]models.Host)

	for _, fHost := range foundHosts {
		mac := strings.ToLower(fHost.Mac)
		found[mac] = append(found[mac], fHost)
	}

	return found
}

// merge makes one host out of all that was found for a device. Its main address stays the
// same as long as it answers, otherwise it would change with every scan.
func merge(found []models.Host, currentIP string) models.Host {
	host := found[0]

	for _, fHost := range found {
		if fHost.IP == currentIP {
			host = fHost
		}
	}

	host.Addresses = models.TagList{}
	for _, fHost := range found {
		if !slices.Contains(host.Addresses, fHost.IP) {
			host.Addresses = append(host.Addresses, fHost.IP)
		}
	}

	return host
}

func compareHosts(foundHosts map[string][]models.Host) {

	allHosts, ok := gdb.Select("now")
	if !ok {
		return
	}

	vendors := macvendor.Parse(conf.AppConfig.MacVendors)
	states := make([]models.Host, 0, len(allHosts)) // for the history and the metrics

	for _, aHost := range allHosts {
		changes := gdb.Changes{}

		mac := strings.ToLower(aHost.Mac)
		fHost := models.Host{}
		found, exists := foundHosts[mac]
		if exists {
			fHost = merge(found, aHost.IP)
			aHost.Iface = fHost.Iface
			aHost.IP = fHost.IP
			aHost.Now = 1
			changes.SetFound(fHost)

			delete(foundHosts, mac)
		} else {
			aHost.Now = 0
			changes.SetOffline()
		}

		// Keep Hardware in sync with arp-scan's current vendor lookup, so an updated OUI
		// database (see internal/oui) actually improves already-known hosts too, not just
		// newly discovered ones. Only overwrite when arp-scan found something - never blank
		// out a previously resolved value. Custom names win, for offline hosts too.
		hw := fHost.Hw
		if name, ok := vendors.Lookup(aHost.Mac); ok {
			hw = name
		}
		if hw != "" && hw != aHost.Hw {
			aHost.Hw = hw
			changes.SetHw(hw)
		}

		if !gdb.Update(aHost.ID, changes) {
			continue // deleted since the scan was started
		}

		// Retry DNS resolution for hosts that still have no name - e.g. statically
		// configured devices whose reverse DNS entry wasn't there yet (or didn't exist at
		// all) the first time this host was discovered. Only fills in a blank name, never
		// touches one that was resolved before or set by hand via the UI, so manual renames
		// are never overwritten on a later scan.
		if exists && aHost.Name == "" {
			if name, dns := check.DNS(aHost); name != "" {
				aHost.Name = name
				aHost.DNS = dns
				gdb.SetFirstName(aHost.ID, name, dns)
			}
		}

		states = append(states, aHost)
	}

	for _, found := range foundHosts {
		fHost := merge(found, "")

		if name, ok := vendors.Lookup(fHost.Mac); ok {
			fHost.Hw = name
		}

		fHost.Name, fHost.DNS = check.DNS(fHost)

		host, ok := gdb.Create("now", fHost)
		if ok {
			states = append(states, host)
		}
		notify.Unknown(host) // Log and Shoutrrr
	}

	record(states)
}

// record adds the current state of all hosts to the history and the metrics
func record(hosts []models.Host) {
	date := time.Now().Format("2006-01-02 15:04:05")

	for _, host := range hosts {
		host.Date = date
		host.Addresses = nil // only needed for the current state
		gdb.Create("history", host)
	}

	if conf.AppConfig.InfluxEnable {
		influx.Add(conf.AppConfig, hosts)
	}
	if conf.AppConfig.PrometheusEnable {
		prometheus.Set(hosts)
	}
}
