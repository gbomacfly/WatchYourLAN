package gdb

import (
	"fmt"
	"path/filepath"
	"slices"
	"sync"
	"testing"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

func open(t *testing.T) {
	t.Helper()
	conf.AppConfig.UseDB = "sqlite"
	conf.AppConfig.DBPath = filepath.Join(t.TempDir(), "scan.db")
	Start()
}

func create(t *testing.T, host models.Host) models.Host {
	t.Helper()
	created, ok := Create("now", host)
	if !ok || created.ID == 0 {
		t.Fatalf("host was not created: %+v", created)
	}
	return created
}

// The scan and the API write to the same host. None of them may undo what the other did.
func TestUpdateOnlyChangesItsColumns(t *testing.T) {
	open(t)
	host := create(t, models.Host{Mac: "aa:bb:cc:dd:ee:ff", IP: "192.168.1.5", Hw: "Vendor", Now: 1})

	edit := Changes{}
	edit.SetName("nas")
	edit.SetKnown(1)
	edit.SetTags(models.TagList{"IoT", "Network"})
	edit.SetPortScan(models.PortScanResult{ScannedAt: "2026-12-30 10:00:00", Ports: []models.PortScanEntry{{Port: 22, Banner: "SSH"}}})
	if !Update(host.ID, edit) {
		t.Fatal("not updated")
	}

	found := Changes{}
	found.SetFound(models.Host{IP: "192.168.1.6", Addresses: models.TagList{"192.168.1.6", "10.0.0.6"}, Iface: "eth0", Date: "2026-12-30 10:01:00"})
	if !Update(host.ID, found) {
		t.Fatal("not updated")
	}
	SetFirstName(host.ID, "from-dns", "from-dns") // has a name already

	got := SelectByID(host.ID)
	if got.Name != "nas" || got.Known != 1 || !slices.Equal(got.Tags, models.TagList{"IoT", "Network"}) ||
		len(got.PortScan.Ports) != 1 || got.PortScan.Ports[0].Port != 22 {
		t.Errorf("the changes of the user are lost: %+v", got)
	}
	if got.IP != "192.168.1.6" || got.Iface != "eth0" || got.Date != "2026-12-30 10:01:00" || got.Now != 1 || got.Hw != "Vendor" ||
		!slices.Equal(got.Addresses, models.TagList{"192.168.1.6", "10.0.0.6"}) {
		t.Errorf("the changes of the scan are lost: %+v", got)
	}

	offline := Changes{}
	offline.SetOffline()
	Update(host.ID, offline)
	if got := SelectByID(host.ID); got.Now != 0 || got.Date != "2026-12-30 10:01:00" {
		t.Errorf("unexpected state when offline: %+v", got)
	}
}

func TestUpdateDoesNotBringBackDeletedHosts(t *testing.T) {
	open(t)
	host := create(t, models.Host{Mac: "aa:bb:cc:dd:ee:ff"})
	Delete("now", host.ID)

	changes := Changes{}
	changes.SetOffline()
	if Update(host.ID, changes) {
		t.Error("updated a deleted host")
	}
	if hosts, ok := Select("now"); !ok || len(hosts) != 0 {
		t.Errorf("got %v, want no hosts", hosts)
	}
}

func TestSetFirstName(t *testing.T) {
	open(t)
	host := create(t, models.Host{Mac: "aa:bb:cc:dd:ee:ff"})

	SetFirstName(host.ID, "nas.fritz.box", "nas.fritz.box")
	if got := SelectByID(host.ID); got.Name != "nas.fritz.box" || got.DNS != "nas.fritz.box" {
		t.Errorf("unexpected names: %+v", got)
	}
}

func TestWritingAtTheSameTime(t *testing.T) {
	open(t)
	const writers, each = 8, 25

	var wait sync.WaitGroup
	for i := range writers {
		wait.Go(func() {
			for j := range each {
				if _, ok := Create("history", models.Host{Mac: fmt.Sprintf("%d-%d", i, j), Date: "2026-12-30 10:00:00"}); !ok {
					t.Error("not created")
				}
			}
		})
	}
	wait.Wait()

	if hosts, _ := Select("history"); len(hosts) != writers*each {
		t.Errorf("%d entries, want %d", len(hosts), writers*each)
	}
	if n := DeleteOldHistory("2026-12-31"); n != writers*each {
		t.Errorf("%d entries deleted, want %d", n, writers*each)
	}
}

// Changing the database in the settings creates its tables
func TestConnectAgain(t *testing.T) {
	open(t)
	create(t, models.Host{Mac: "aa:bb:cc:dd:ee:ff"})

	conf.AppConfig.DBPath = filepath.Join(t.TempDir(), "other.db")
	Connect()

	if hosts, ok := Select("now"); !ok || len(hosts) != 0 {
		t.Errorf("ok %v, hosts %v, want an empty table", ok, hosts)
	}
	create(t, models.Host{Mac: "aa:bb:cc:dd:ee:ff"})
}

// A database from a version before 2.23.0 has no column for the addresses
func TestUpgrade(t *testing.T) {
	open(t)
	host := create(t, models.Host{Mac: "aa:bb:cc:dd:ee:ff", Name: "nas", IP: "192.168.1.5"})
	for _, table := range []string{"now", "history"} {
		if err := current.Load().Exec("ALTER TABLE " + table + " DROP COLUMN \"ADDRESSES\"").Error; err != nil {
			t.Fatal(err)
		}
	}

	Connect()

	hosts, ok := Select("now")
	if !ok || len(hosts) != 1 || hosts[0].Name != "nas" || len(hosts[0].Addresses) != 0 {
		t.Fatalf("ok %v, unexpected hosts %+v", ok, hosts)
	}
	found := Changes{}
	found.SetFound(models.Host{IP: "192.168.1.5", Addresses: models.TagList{"192.168.1.5"}})
	if !Update(host.ID, found) || len(SelectByID(host.ID).Addresses) != 1 {
		t.Error("addresses were not saved")
	}
}
