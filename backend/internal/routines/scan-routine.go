package routines

import (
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

func startScan(quit chan bool) {
	var lastDate, nowDate, plusDate time.Time
	var foundHosts []models.Host

	for {
		select {
		case <-quit:
			return
		default:
			nowDate = time.Now()
			plusDate = lastDate.Add(time.Duration(conf.AppConfig.Timeout) * time.Second)

			if nowDate.After(plusDate) {

				foundHosts = arp.Scan(conf.AppConfig.Ifaces, conf.AppConfig.ArpArgs, conf.AppConfig.ArpStrs)

				// Make map of found hosts
				foundHostsMap := make(map[string]models.Host)
				for _, fHost := range foundHosts {
					foundHostsMap[fHost.Mac] = fHost
				}

				compareHosts(foundHostsMap)
				removeExpired() // cleanup.go

				lastDate = time.Now()
			}

			time.Sleep(time.Duration(1) * time.Minute)
		}
	}
}

func compareHosts(foundHostsMap map[string]models.Host) {

	allHosts, ok := gdb.Select("now")
	if !ok {
		return
	}

	vendors := macvendor.Parse(conf.AppConfig.MacVendors)

	for _, aHost := range allHosts {

		fHost, exists := foundHostsMap[aHost.Mac]
		if exists {

			aHost.Iface = fHost.Iface
			aHost.IP = fHost.IP
			aHost.Date = fHost.Date
			aHost.Now = 1

			// Keep Hardware in sync with arp-scan's current vendor lookup, so an
			// updated OUI database (see internal/oui) actually improves already-known
			// hosts too, not just newly discovered ones. Only overwrite when arp-scan
			// found something - never blank out a previously resolved value.
			if fHost.Hw != "" {
				aHost.Hw = fHost.Hw
			}

			// Retry DNS resolution for hosts that still have no name - e.g. statically
			// configured devices whose reverse DNS entry wasn't there yet (or didn't
			// exist at all) the first time this host was discovered. Only fills in a
			// blank name, never touches one that was resolved before or set by hand via
			// the UI, so manual renames are never overwritten on a later scan.
			if aHost.Name == "" {
				if name, dns := check.DNS(aHost); name != "" {
					aHost.Name = name
					aHost.DNS = dns
				}
			}

			delete(foundHostsMap, aHost.Mac)

		} else {
			aHost.Now = 0
		}

		// Custom names win over arp-scan's lookup, for offline hosts too
		if name, ok := vendors.Lookup(aHost.Mac); ok {
			aHost.Hw = name
		}
		gdb.Update("now", aHost)

		aHost.ID = 0
		aHost.Date = time.Now().Format("2006-01-02 15:04:05")
		gdb.Update("history", aHost)

		if conf.AppConfig.InfluxEnable {
			influx.Add(conf.AppConfig, aHost)
		}
		if conf.AppConfig.PrometheusEnable {
			prometheus.Add(aHost)
		}
	}

	for _, fHost := range foundHostsMap {

		if name, ok := vendors.Lookup(fHost.Mac); ok {
			fHost.Hw = name
		}

		fHost.Name, fHost.DNS = check.DNS(fHost)
		notify.Unknown(fHost) // Log and Shoutrrr

		gdb.Update("now", fHost)
	}
}
