package cleanup

import (
	"reflect"
	"testing"
	"time"

	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

var now = time.Date(2026, 12, 30, 12, 0, 0, 0, time.Local)

func daysAgo(days int) string { return now.AddDate(0, 0, -days).Format(dateFormat) }

func ids(hosts []models.Host) []int {
	list := []int{}
	for _, host := range hosts {
		list = append(list, host.ID)
	}
	return list
}

var hosts = []models.Host{
	{ID: 1, Now: 1, Date: daysAgo(0)},
	{ID: 2, Date: daysAgo(1)},
	{ID: 3, Date: daysAgo(40)},
	{ID: 4, Date: daysAgo(40), Known: 1},
	{ID: 5, Date: daysAgo(40), Tags: models.TagList{"IoT"}},
	{ID: 6, Date: ""},                    // added by hand
	{ID: 7, Now: 1, Date: daysAgo(40)},   // just came back
	{ID: 8, Date: "40 days ago, broken"}, // never remove what can't be read
}

func TestOffline(t *testing.T) {
	if got, want := ids(Offline(hosts, now)), []int{2, 3}; !reflect.DeepEqual(got, want) {
		t.Errorf("Offline() = %v, want %v", got, want)
	}
}

func TestExpired(t *testing.T) {
	for days, want := range map[int][]int{30: {3}, 1: {3}, 40: {}, 365: {}, 0: {}, -5: {}, 1 << 40: {}} {
		if got := ids(Expired(hosts, days, now)); !reflect.DeepEqual(got, want) {
			t.Errorf("Expired(%d days) = %v, want %v", days, got, want)
		}
	}
}

func TestExpiredNothingOnline(t *testing.T) {
	offline := []models.Host{{ID: 1, Date: daysAgo(40)}, {ID: 2, Date: daysAgo(50)}}
	if got := Expired(offline, 30, now); len(got) != 0 {
		t.Errorf("Expired() = %v, want none while no device is online", ids(got))
	}
}
