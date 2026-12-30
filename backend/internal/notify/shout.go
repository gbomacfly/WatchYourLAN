package notify

import (
	"fmt"
	"log/slog"
	"os"

	"github.com/nicholas-fedor/shoutrrr"

	"github.com/gbomacfly/WatchYourLAN/internal/conf"
	"github.com/gbomacfly/WatchYourLAN/internal/guiurl"
	"github.com/gbomacfly/WatchYourLAN/internal/ingress"
	"github.com/gbomacfly/WatchYourLAN/internal/models"
	"github.com/gbomacfly/WatchYourLAN/internal/netifaces"
)

// Unknown - send message to log and shoutrrr, with a link to the page of the host
func Unknown(host models.Host) {

	msg := fmt.Sprintf("Unknown host found. Name: '%s', IP: '%s', MAC: '%s', Hw: '%s', Iface: '%s'", host.Name, host.IP, host.Mac, host.Hw, host.Iface)

	slog.Warn(msg)
	shout(msg, host.ID)
}

// Test Shoutrrr notification
func Test() {

	msg := "test notification"
	slog.Info("Sending " + msg)
	shout(msg, 0)
}

// shout - send msg to Shoutrrr, with a link to the host or, if the ID is 0, to the web GUI
func shout(msg string, hostID int) {

	hostname, _ := os.Hostname()
	wyl := "WatchYourLAN on '" + hostname + "': "

	if conf.AppConfig.ShoutURL != "" {
		if link := server().Link(hostID); link != "" {
			msg += "\n" + link
		}
		err := shoutrrr.Send(conf.AppConfig.ShoutURL, wyl+msg)
		if err != nil {
			slog.Error("Notification failed (shoutrrr)", "error", err)
		}
	}
}

func server() guiurl.Server {
	server := guiurl.Server{
		URL:         conf.AppConfig.GuiURL,
		Host:        conf.AppConfig.Host,
		Port:        conf.AppConfig.Port,
		OnlyIngress: ingress.Only(ingress.OptionsFile),
	}
	for _, iface := range netifaces.List() {
		server.Addresses = append(server.Addresses, iface.Address)
	}

	return server
}
