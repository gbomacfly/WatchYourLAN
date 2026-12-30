package influx

import (
	"testing"

	"github.com/gbomacfly/WatchYourLAN/internal/models"
)

func TestLine(t *testing.T) {
	tests := []struct {
		host models.Host
		want string
	}{
		{
			models.Host{Name: "nas", IP: "192.168.1.5", Iface: "eth0", Mac: "aa:bb:cc:dd:ee:ff", Known: 1, Now: 1},
			`WatchYourLAN,IP=192.168.1.5,iface=eth0,name=nas,mac=aa:bb:cc:dd:ee:ff,known=1 state=1`,
		},
		{ // added by hand, never seen
			models.Host{Name: "TV, living=room", Mac: "aa:bb:cc:dd:ee:ff"},
			`WatchYourLAN,name=TV\,\ living\=room,mac=aa:bb:cc:dd:ee:ff,known=0 state=0`,
		},
		{
			models.Host{Mac: "aa:bb:cc:dd:ee:ff", IP: "192.168.1.6"},
			`WatchYourLAN,IP=192.168.1.6,name=unknown,mac=aa:bb:cc:dd:ee:ff,known=0 state=0`,
		},
	}
	for _, test := range tests {
		if got := line(test.host); got != test.want {
			t.Errorf("got  %s\nwant %s", got, test.want)
		}
	}
}
